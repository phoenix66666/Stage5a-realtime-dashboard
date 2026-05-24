<template>
  <div class="card chart-card">
    <div class="chart-header">
      <span class="chart-title">Packet Rate (10s windows)</span>
      <div class="legend">
        <span class="leg"><span class="sq" style="background:var(--green)"></span>Up</span>
        <span class="leg"><span class="sq" style="background:var(--red)"></span>Down</span>
      </div>
    </div>
    <div class="chart-body">
      <VChart v-if="hasData" :option="option" :update-options="{ notMerge: false }" autoresize style="height:100%;width:100%" />
      <div v-else class="empty">
        <div class="spinner"></div>
        <span>Building candles (10s windows)…</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'

const store   = useStreamStore()
const hasData = computed(() => store.candleData.length > 0)

const option = computed(() => {
  const data = store.candleData

  return {
    animation: false,
    backgroundColor: 'transparent',
    grid: { top: 12, right: 20, bottom: 36, left: 58 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(11,18,35,0.95)',
      borderColor: 'rgba(255,255,255,0.1)',
      textStyle: { color: '#dce8f8', fontSize: 11 },
      formatter(params: any[]) {
        const p = params[0]
        if (!p?.value) return ''
        const [o, c, l, h] = p.value
        return `
          <div style="font-size:11px">
            <div style="color:#7a90b8;margin-bottom:5px">${p.name}</div>
            Open: ${Number(o).toFixed(2)} kpps<br>
            Close: ${Number(c).toFixed(2)} kpps<br>
            High: <span style="color:#00e676">${Number(h).toFixed(2)}</span><br>
            Low: <span style="color:#ff1744">${Number(l).toFixed(2)}</span>
          </div>`
      },
    },
    xAxis: {
      type: 'category',
      data: data.map(c => new Date(c.timestamp).toLocaleTimeString('en-US', { hour12:false, minute:'2-digit', second:'2-digit' })),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisTick: { show: false },
      axisLabel: { color: '#3a4f70', fontSize: 9 },
    },
    yAxis: {
      type: 'value',
      scale: true,   // auto-scale — don't start from 0
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)', type: 'dashed' } },
      axisLabel: { color: '#3a4f70', fontSize: 10, formatter: (v: number) => `${v.toFixed(1)}k` },
    },
    series: [{
      type: 'candlestick',
      // ECharts candlestick data format: [open, close, low, high]
      data: data.map(c => [c.open, c.close, c.low, c.high]),
      barMaxWidth: 20,
      itemStyle: {
        color:        '#00e676',   // green candle (close > open)
        color0:       '#ff1744',   // red candle   (close < open)
        borderColor:  '#00e676',
        borderColor0: '#ff1744',
      },
    }]
  }
})
</script>