import type { NetworkDataPoint, SecurityEvent, AttackTypeCount,
              PacketCandle, MetricSnapshot } from '@/types'

// ── Helper functions ─────────────────────────────────────────────────

// Clamp: keep a value within min…max
function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max)
}

// Random gaussian noise centred around 0
function noise(amplitude: number): number {
  return (Math.random() - 0.5) * 2 * amplitude
}

// Random IP address
function randomIp(): string {
  return [
    Math.floor(Math.random() * 222) + 1,
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 256),
    Math.floor(Math.random() * 254) + 1,
  ].join('.')
}

// Pick a random item from an array
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

// ── Static data tables ────────────────────────────────────────────────

const ATTACK_TYPES = [
  { name: 'DDoS',          color: '#ff1744', weight: 28, severity: 'critical' as const },
  { name: 'SQL Injection', color: '#ff6d00', weight: 22, severity: 'high'     as const },
  { name: 'Brute Force',   color: '#ffb300', weight: 18, severity: 'medium'   as const },
  { name: 'XSS',           color: '#aa00ff', weight: 12, severity: 'high'     as const },
  { name: 'Port Scan',     color: '#00b0ff', weight: 10, severity: 'low'      as const },
  { name: 'Malware',       color: '#d50000', weight: 6,  severity: 'critical' as const },
  { name: 'Phishing',      color: '#ff6d00', weight: 4,  severity: 'high'     as const },
]

// Weighted random selection: attacks that happen more often have higher weight
function pickWeightedAttack() {
  const total = ATTACK_TYPES.reduce((s, a) => s + a.weight, 0)
  let r = Math.random() * total
  for (const a of ATTACK_TYPES) {
    r -= a.weight
    if (r <= 0) return a
  }
  return ATTACK_TYPES[0]
}

// ── The StreamSimulator class ─────────────────────────────────────────
// Encapsulates all the simulation state and timer management

export class StreamSimulator {
  // Timers (stored so we can clear them on destroy)
  private networkInterval: ReturnType<typeof setInterval> | null = null
  private eventTimeout:    ReturnType<typeof setTimeout>  | null = null
  private candleInterval:  ReturnType<typeof setInterval> | null = null

  // Smooth signal state — these evolve over time
  private phase1 = Math.random() * Math.PI * 2   // independent sine phases
  private phase2 = Math.random() * Math.PI * 2
  private attackMode = false                       // are we in an attack surge?
  private attackTimer = 0                          // countdown to next mode change

  // Session accumulators
  private totalBlocked = 0
  private attackCounts = new Map(ATTACK_TYPES.map(a => [a.name, Math.floor(Math.random() * 30)]))

  // Buffer for building candles (10-second windows)
  private candleBuffer: number[] = []

  // Callbacks — the store provides these
  private onNetwork?: (d: NetworkDataPoint) => void
  private onEvent?:   (e: SecurityEvent)    => void
  private onCandle?:  (c: PacketCandle)     => void

  constructor(callbacks: {
    onNetwork?: (d: NetworkDataPoint) => void
    onEvent?:   (e: SecurityEvent)    => void
    onCandle?:  (c: PacketCandle)     => void
  }) {
    this.onNetwork = callbacks.onNetwork
    this.onEvent   = callbacks.onEvent
    this.onCandle  = callbacks.onCandle
  }

  start(): void {
    this.startNetworkStream()
    this.scheduleNextEvent()
    this.startCandleStream()
  }

  stop(): void {
    if (this.networkInterval) clearInterval(this.networkInterval)
    if (this.eventTimeout)    clearTimeout(this.eventTimeout)
    if (this.candleInterval)  clearInterval(this.candleInterval)
    this.networkInterval = null
    this.eventTimeout    = null
    this.candleInterval  = null
  }

  destroy(): void { this.stop() }

  // ── Network data stream: every 500ms ─────────────────────────────

  private startNetworkStream(): void {
    this.networkInterval = setInterval(() => {
      // Advance the sine wave phases
      this.phase1 += 0.07
      this.phase2 += 0.11

      // Randomly toggle "attack mode" (surges in traffic)
      this.attackTimer -= 500
      if (this.attackTimer <= 0) {
        this.attackMode  = Math.random() < 0.15
        this.attackTimer = 8000 + Math.random() * 20000
      }

      const spike = this.attackMode ? 60 + Math.random() * 100 : 0

      // Generate smooth inbound traffic
      const inbound = clamp(
        65 +
        Math.sin(this.phase1) * 22 +         // slow sine wave
        Math.sin(this.phase2 * 2.3) * 10 +   // faster harmonic
        noise(12) +                            // random noise
        spike,                                 // attack spike
        2, 400
      )

      // Outbound is correlated with inbound but smaller
      const outbound = clamp(38 + Math.sin(this.phase1 + 1.2) * 15 + noise(8) + spike * 0.4, 1, 200)

      // Packets per second
      const packets = clamp(8.5 + Math.sin(this.phase2) * 3 + noise(1.5) + spike * 0.08, 0.1, 80)

      // Active connections
      const connections = clamp(Math.round(12400 + Math.sin(this.phase1 * 1.7) * 2000 + noise(800) + spike * 40), 500, 120000)

      this.candleBuffer.push(packets)

      const point: NetworkDataPoint = {
        timestamp:   Date.now(),
        inbound:     parseFloat(inbound.toFixed(2)),
        outbound:    parseFloat(outbound.toFixed(2)),
        packets:     parseFloat(packets.toFixed(3)),
        connections,
        anomaly:     spike > 40,
      }

      this.onNetwork?.(point)
    }, 500)
  }

  // ── Security events: every 1.5–4 seconds ─────────────────────────
  // Uses setTimeout (not setInterval) because the delay is variable

  private scheduleNextEvent(): void {
    const delay = this.attackMode
      ? 400 + Math.random() * 600     // faster during attacks
      : 1500 + Math.random() * 2500   // slower in normal mode

    this.eventTimeout = setTimeout(() => {
      this.onEvent?.(this.generateEvent())
      this.scheduleNextEvent()   // schedule the NEXT event after this one fires
    }, delay)
  }

  private generateEvent(): SecurityEvent {
    const attack  = pickWeightedAttack()
    const blocked = Math.random() < 0.78   // 78% are blocked

    if (blocked) this.totalBlocked++
    this.attackCounts.set(attack.name, (this.attackCounts.get(attack.name) ?? 0) + 1)

    // Context-specific descriptions make the data feel real
    const descriptions: Record<string, string[]> = {
      'DDoS':          ['Volumetric flood — 400k req/s', 'SYN flood on port 443', 'UDP amplification attack'],
      'SQL Injection':  ['UNION SELECT attack on /api/users', 'Blind SQLi — time-based', "OR 1=1 payload blocked"],
      'Brute Force':   ['500 failed logins in 60s', 'SSH credential stuffing', 'API key brute force'],
      'XSS':           ['Reflected XSS in search param', 'Stored XSS payload', 'DOM-based script injection'],
      'Port Scan':     ['Full TCP sweep — 60k ports', 'SYN stealth scan', 'Service enumeration'],
      'Malware':       ['Trojan detected: CVE-2024-1234', 'Ransomware C2 callback', 'Beacon pattern detected'],
      'Phishing':      ['Malicious redirect in headers', 'Credential harvest page', 'Spoofed domain detected'],
    }

    return {
      id:             Math.random().toString(36).slice(2, 11),
      timestamp:      Date.now(),
      type:           attack.name.toLowerCase().replace(' ', '') as any,
      severity:       attack.severity,
      sourceIp:       randomIp(),
      sourceCountry:  pick(['CN','RU','US','KR','BR','DE','IN','NL']),
      targetEndpoint: pick(['/api/auth','/api/admin','/.env','/wp-admin','/api/data']),
      description:    pick(descriptions[attack.name] ?? ['Attack detected']),
      blocked,
      signature:      Math.random() > 0.5 ? pick(['CVE-2023-44487','RULE:SQL-002','RULE:XSS-007']) : undefined,
    }
  }

  // ── Candlestick candles: every 10 seconds ─────────────────────────
  // Aggregate the last 10s of packet data into OHLC

  private startCandleStream(): void {
    this.candleInterval = setInterval(() => {
      const window = this.candleBuffer.splice(0)   // take and clear the buffer
      if (window.length === 0) return

      const candle: PacketCandle = {
        timestamp: Date.now(),
        open:  parseFloat(window[0].toFixed(3)),
        close: parseFloat(window[window.length - 1].toFixed(3)),
        high:  parseFloat(Math.max(...window).toFixed(3)),
        low:   parseFloat(Math.min(...window).toFixed(3)),
      }
      this.onCandle?.(candle)
    }, 10000)
  }

  // ── Public accessors for derived data ─────────────────────────────

  getAttackTypeCounts(): AttackTypeCount[] {
    return ATTACK_TYPES.map(a => ({
      name:    a.name,
      count:   this.attackCounts.get(a.name) ?? 0,
      blocked: Math.floor((this.attackCounts.get(a.name) ?? 0) * 0.78),
      color:   a.color,
    })).sort((a, b) => b.count - a.count)
  }

  getMetricSnapshot(networkHistory: NetworkDataPoint[]): MetricSnapshot {
    const recent  = networkHistory.slice(-10)
    const avgIn   = recent.reduce((s, p) => s + p.inbound,  0) / (recent.length || 1)
    const avgPkt  = recent.reduce((s, p) => s + p.packets,  0) / (recent.length || 1)
    const latestC = recent.at(-1)?.connections ?? 12400
    const totalMb = networkHistory.reduce((s, p) => s + p.inbound + p.outbound, 0) * 0.5 / 1000

    return {
      totalTrafficGb:    parseFloat(totalMb.toFixed(3)),
      blockedThreats:    this.totalBlocked,
      activeConnections: latestC,
      avgResponseMs:     clamp(12 + noise(8) + (this.attackMode ? 40 : 0), 4, 500),
      threatScore:       clamp(30 + (avgIn > 200 ? 30 : avgIn / 10) + (this.attackMode ? 25 : 0) + noise(5), 0, 100),
      blockRate:         clamp(78 + noise(4), 0, 100),
    }
  }
}