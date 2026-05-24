<template>
  <div class="card chart-card">
    <!-- Header -->
    <div class="chart-header">
      <span class="chart-title">Network Traffic</span>
      <div class="legend">
        <span class="leg"><span class="dot" style="background:var(--cyan)"></span>Inbound</span>
        <span class="leg"><span class="dot" style="background:var(--purple)"></span>Outbound</span>
      </div>
    </div>

    <!-- Chart area -->
    <div class="chart-body">
      <VChart
        v-if="hasData"
        :option="option"
        :update-options="{ notMerge: false }"
        autoresize
        style="height:100%;width:100%"
      />
      <!-- Empty state while data loads -->
      <div v-else class="empty">
        <div class="spinner"></div>
        <span>Awaiting stream…</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'

const store   = useStreamStore()
const hasData = computed(() => store.visibleNetworkData.length > 1)

// This computed re-runs every time visibleNetworkData changes
// ECharts only re-renders the changed parts (not a full redraw)
const option = computed(() => {
  const data = store.visibleNetworkData

  return {
    animation: false,       // CRITICAL: disable for real-time data
    backgroundColor: 'transparent',

    // The grid defines the chart area within the container
    grid: { top: 12, right: 20, bottom: 36, left: 58 },

    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(11,18,35,0.95)',
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      textStyle: { color: '#dce8f8', fontSize: 12 },
    },

    xAxis: {
      type: 'time',    // ECharts formats time values automatically
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#3a4f70',
        fontSize: 10,
        formatter: (v: number) => new Date(v).toLocaleTimeString('en-US', {
          hour12: false, minute: '2-digit', second: '2-digit'
        }),
      },
      splitLine: { show: false },
    },

    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)', type: 'dashed' } },
      axisLabel: { color: '#3a4f70', fontSize: 10, formatter: (v: number) => `${v}M` },
    },

    series: [
      {
        name: 'Inbound',
        type: 'line',
        smooth: 0.4,         // slightly curved lines
        showSymbol: false,   // no dots on data points
        sampling: 'lttb',   // downsample if too many points (important for performance!)
        data: data.map(p => [p.timestamp, p.inbound]),   // [x, y] pairs
        lineStyle: { color: '#00d4ff', width: 2 },
        areaStyle: {
          // Gradient fill below the line
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0,212,255,0.25)' },
              { offset: 1, color: 'rgba(0,212,255,0.02)' },
            ]
          }
        },
      },
      {
        name: 'Outbound',
        type: 'line',
        smooth: 0.4,
        showSymbol: false,
        sampling: 'lttb',
        data: data.map(p => [p.timestamp, p.outbound]),
        lineStyle: { color: '#aa00ff', width: 1.5 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(170,0,255,0.18)' },
              { offset: 1, color: 'rgba(170,0,255,0.01)' },
            ]
          }
        },
      },
    ],
  }
})
</script>

<style scoped>
.chart-card { display: flex; flex-direction: column; }
.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px 10px;
  border-bottom: 1px solid var(--border);
}
.chart-title { font-size: 0.8rem; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.08em; }
.chart-body { flex: 1; min-height: 0; padding: 8px 4px 4px; position: relative; }
.legend { display: flex; gap: 12px; }
.leg { display: flex; align-items: center; gap: 5px; font-size: 0.72rem; color: var(--text2); }
.dot { width: 8px; height: 8px; border-radius: 50%; }
.empty { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 12px; color: var(--text3); font-size: 0.8rem; }
</style>