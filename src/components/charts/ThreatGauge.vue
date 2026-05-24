<template>
  <div class="card gauge-card">
    <div class="chart-header">
      <span class="chart-title">Threat Score</span>
      <span class="threat-badge" :class="`threat-${threatLevel}`">{{ threatLevel.toUpperCase() }}</span>
    </div>

    <div class="chart-body">
      <VChart :option="option" :update-options="{ notMerge: false }" autoresize style="height:100%;width:100%" />
    </div>

    <!-- Stats below the gauge -->
    <div class="gauge-stats">
      <div class="stat">
        <div class="stat-value" style="color:var(--green)">{{ store.metrics.blockRate.toFixed(1) }}%</div>
        <div class="stat-label">Block Rate</div>
      </div>
      <div class="divider"></div>
      <div class="stat">
        <div class="stat-value" style="color:var(--red)">{{ store.criticalCount }}</div>
        <div class="stat-label">Critical</div>
      </div>
      <div class="divider"></div>
      <div class="stat">
        <div class="stat-value" style="color:var(--cyan)">{{ formatCount(store.metrics.activeConnections) }}</div>
        <div class="stat-label">Connections</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'
import { formatCount } from '@/utils/formatters'

const store = useStreamStore()

const threatLevel = computed(() => {
  const s = store.metrics.threatScore
  if (s >= 70) return 'critical'
  if (s >= 45) return 'high'
  if (s >= 25) return 'medium'
  return 'low'
})

const gaugeColor = computed(() => ({
  critical: '#ff1744',
  high:     '#ffb300',
  medium:   '#aa00ff',
  low:      '#00e676',
}[threatLevel.value]))

const option = computed(() => ({
  animation: true,
  animationDuration: 600,
  animationEasing: 'cubicOut',
  backgroundColor: 'transparent',
  series: [{
    type: 'gauge',
    center: ['50%', '60%'],
    radius: '88%',
    startAngle: 200,
    endAngle: -20,
    min: 0,
    max: 100,
    // Color zones: green → cyan → purple → orange → red
    axisLine: {
      lineStyle: {
        width: 14,
        color: [
          [0.25, '#00e676'],
          [0.45, '#00d4ff'],
          [0.70, '#aa00ff'],
          [0.85, '#ffb300'],
          [1.00, '#ff1744'],
        ]
      }
    },
    pointer: {
      length: '60%',
      width: 5,
      offsetCenter: [0, '-15%'],
      itemStyle: { color: gaugeColor.value },
    },
    axisTick:  { length: 10,  lineStyle: { color: 'rgba(255,255,255,0.1)' } },
    splitLine: { length: 16,  lineStyle: { color: 'rgba(255,255,255,0.1)', width: 2 } },
    axisLabel: { color: '#3a4f70', fontSize: 10, distance: -42 },
    detail: {
      valueAnimation: true,   // smooth number transition
      fontSize: 30,
      fontWeight: 700,
      color: gaugeColor.value,
      offsetCenter: [0, '15%'],
      formatter: (v: number) => v.toFixed(0),
    },
    data: [{ value: store.metrics.threatScore }],
  }]
}))
</script>

<style scoped>
.gauge-card { display: flex; flex-direction: column; }
.chart-body { flex: 1; min-height: 0; padding: 4px; }
.threat-badge { font-size: 0.68rem; font-weight: 700; padding: 2px 7px; border-radius: 3px; font-family: var(--font-mono); }
.threat-critical { background: var(--red-dim);    color: var(--red);    border: 1px solid var(--red);    }
.threat-high     { background: var(--yellow-dim); color: var(--yellow); border: 1px solid var(--yellow); }
.threat-medium   { background: var(--purple-dim); color: var(--purple); border: 1px solid var(--purple); }
.threat-low      { background: var(--green-dim);  color: var(--green);  border: 1px solid var(--green);  }
.gauge-stats { display: flex; align-items: center; justify-content: space-around; padding: 10px 16px 14px; border-top: 1px solid var(--border); }
.stat { text-align: center; }
.stat-value { font-size: 1.05rem; font-weight: 700; font-family: var(--font-mono); margin-bottom: 2px; }
.stat-label { font-size: 0.67rem; color: var(--text3); text-transform: uppercase; letter-spacing: 0.06em; }
.divider { width: 1px; height: 28px; background: var(--border); }
</style>