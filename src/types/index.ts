// ── One data point for the network traffic chart ──────────────────────
export interface NetworkDataPoint {
  timestamp: number    // Unix ms — used as the X axis
  inbound:   number    // Mbps incoming traffic
  outbound:  number    // Mbps outgoing traffic
  packets:   number    // kpps (thousands of packets per second)
  connections: number  // active TCP connections
  anomaly:   boolean   // was this a spike / attack?
}

// ── One candle for the candlestick chart (10-second windows) ─────────
export interface PacketCandle {
  timestamp: number
  open:  number    // first packets value in window
  close: number    // last  packets value in window
  high:  number    // max   packets value in window
  low:   number    // min   packets value in window
}

// ── Attack type distribution (for bar chart) ─────────────────────────
export interface AttackTypeCount {
  name:    string
  count:   number
  blocked: number   // subset that was blocked
  color:   string   // hex colour for the bar
}

// ── Severity and type enums ───────────────────────────────────────────
export type EventSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type EventType = 'intrusion' | 'ddos' | 'malware' | 'phishing' |
                        'anomaly'   | 'scan' | 'auth'

// ── One row in the activity feed ─────────────────────────────────────
export interface SecurityEvent {
  id:             string
  timestamp:      number
  type:           EventType
  severity:       EventSeverity
  sourceIp:       string
  sourceCountry:  string
  targetEndpoint: string
  description:    string
  blocked:        boolean
  signature?:     string   // optional CVE or rule reference
}

// ── Aggregated metrics shown in the KPI cards ────────────────────────
export interface MetricSnapshot {
  totalTrafficGb:    number   // GB transferred this session
  blockedThreats:    number   // total blocked events
  activeConnections: number
  avgResponseMs:     number   // simulated latency
  threatScore:       number   // 0–100 overall threat level
  blockRate:         number   // 0–100 percentage of threats blocked
}

// ── UI state types ────────────────────────────────────────────────────
export type TimeRange  = 'live' | '1m' | '5m' | '15m' | '1h'
export type StreamStatus = 'connecting' | 'live' | 'paused' | 'error'

// ── Runtime validation ────────────────────────────────────────────────
// These functions verify that incoming data has the expected shape
// before storing it — prevents crashes from malformed data

export function isValidNetworkPoint(v: unknown): v is NetworkDataPoint {
  if (!v || typeof v !== 'object') return false
  const p = v as Record<string, unknown>
  return (
    typeof p.timestamp   === 'number' &&
    typeof p.inbound     === 'number' &&
    typeof p.outbound    === 'number' &&
    p.inbound  >= 0 &&
    p.outbound >= 0
  )
}

export function isValidEvent(v: unknown): v is SecurityEvent {
  if (!v || typeof v !== 'object') return false
  const e = v as Record<string, unknown>
  return (
    typeof e.id          === 'string' &&
    typeof e.timestamp   === 'number' &&
    typeof e.description === 'string'
  )
}