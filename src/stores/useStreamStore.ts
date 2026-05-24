import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import { StreamSimulator } from '@/utils/dataGenerator'
import type { NetworkDataPoint, SecurityEvent, AttackTypeCount,
              PacketCandle, MetricSnapshot, TimeRange,
              StreamStatus, FilterState } from '@/types'
import { isValidNetworkPoint, isValidEvent } from '@/types'

// Buffer sizes — how many historical points to keep
const MAX_NETWORK = 240   // 2 minutes at 500ms intervals
const MAX_EVENTS  = 150
const MAX_CANDLES = 60

export const useStreamStore = defineStore('stream', () => {
  // ── State ────────────────────────────────────────────────────────

  const status    = ref<StreamStatus>('connecting')
  const isPaused  = ref(false)
  const timeRange = ref<TimeRange>('live')
  const isDark    = ref(true)

  // shallowRef for arrays — Vue won't deep-watch the items, only the reference
  // This is critical for performance with large, frequently-updated arrays
  const networkData = shallowRef<NetworkDataPoint[]>([])
  const events      = shallowRef<SecurityEvent[]>([])
  const candleData  = shallowRef<PacketCandle[]>([])
  const attackTypes = shallowRef<AttackTypeCount[]>([])

  const metrics = ref<MetricSnapshot>({
    totalTrafficGb: 0, blockedThreats: 0, activeConnections: 0,
    avgResponseMs: 0, threatScore: 0, blockRate: 78,
  })

  // Throttle timers — prevent metrics from updating too often
  let metricsThrottle = 0
  let simulator: StreamSimulator | null = null

  // ── Getters (computed values derived from state) ──────────────────

  // Filter network data by the selected time range
  const visibleNetworkData = computed(() => {
    const cutoffs: Record<TimeRange, number> = {
      live: 60_000, '1m': 60_000, '5m': 300_000, '15m': 900_000, '1h': 3_600_000
    }
    const cutoff = Date.now() - cutoffs[timeRange.value]
    return networkData.value.filter(p => p.timestamp >= cutoff)
  })

  // Filter the activity feed
  const filteredEvents = computed(() => {
    return events.value.filter(e => {
      // You could add severity/type filters here
      return true
    })
  })

  const criticalCount = computed(() =>
    events.value.filter(e => e.severity === 'critical').length
  )

  // ── Handlers called by the simulator ─────────────────────────────

  function handleNetwork(point: NetworkDataPoint): void {
    if (isPaused.value) return
    if (!isValidNetworkPoint(point)) return    // validate before storing

    // Rolling buffer: keep only the last MAX_NETWORK points
    const prev = networkData.value
    networkData.value = prev.length >= MAX_NETWORK
      ? [...prev.slice(1), point]   // drop oldest, add newest
      : [...prev, point]

    // Throttle metrics to once per second (not every 500ms)
    const now = Date.now()
    if (now - metricsThrottle > 1000 && simulator) {
      metricsThrottle = now
      metrics.value      = simulator.getMetricSnapshot(networkData.value)
      attackTypes.value  = simulator.getAttackTypeCounts()
    }
  }

  function handleEvent(event: SecurityEvent): void {
    if (isPaused.value) return
    if (!isValidEvent(event)) return

    // Prepend new event — newest first
    const prev = events.value
    events.value = prev.length >= MAX_EVENTS
      ? [event, ...prev.slice(0, MAX_EVENTS - 1)]
      : [event, ...prev]
  }

  function handleCandle(candle: PacketCandle): void {
    if (isPaused.value) return
    const prev = candleData.value
    candleData.value = prev.length >= MAX_CANDLES
      ? [...prev.slice(1), candle]
      : [...prev, candle]
  }

  // ── Actions ───────────────────────────────────────────────────────

  function startStream(): void {
    status.value = 'connecting'
    setTimeout(() => {
      simulator = new StreamSimulator({
        onNetwork: handleNetwork,
        onEvent:   handleEvent,
        onCandle:  handleCandle,
      })
      simulator.start()
      status.value = 'live'
    }, 800)   // simulate connection delay
  }

  function togglePause(): void {
    isPaused.value = !isPaused.value
    status.value   = isPaused.value ? 'paused' : 'live'
  }

  function setTimeRange(range: TimeRange): void {
    timeRange.value = range
  }

  function clearEvents(): void {
    events.value = []
  }

  function toggleTheme(): void {
    isDark.value = !isDark.value
    document.documentElement.classList.toggle('dark', isDark.value)
  }

  function destroy(): void {
    simulator?.destroy()
    simulator = null
  }

  return {
    // State
    status, isPaused, timeRange, isDark,
    networkData, events, candleData, attackTypes, metrics,
    // Getters
    visibleNetworkData, filteredEvents, criticalCount,
    // Actions
    startStream, togglePause, setTimeRange, clearEvents, toggleTheme, destroy,
  }
})