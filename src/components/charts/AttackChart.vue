<template>
  <div class="card chart-card">
    <div class="chart-header">
      <span class="chart-title">Attack Distribution</span>
      <span class="total">{{ totalAttacks.toLocaleString() }} total</span>
    </div>
    <div class="chart-body">
      <VChart v-if="hasData" :option="option" :update-options="{ notMerge: false }" autoresize style="height:100%;width:100%" />
      <div v-else class="empty">No attacks recorded yet</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'

const store = useStreamStore()
const hasData = computed(() => store.attackTypes.length > 0)
const totalAttacks = computed(() => store.attackTypes.reduce((s, a) => s + a.count, 0))

const option = computed(() => {
  // Sort ascending so the biggest bar is at top
  const types = [...store.attackTypes].sort((a, b) => a.count - b.count)

  return {
    animation: true,       // OK to have animation here — updates less frequently
    animationDuration: 400,
    backgroundColor: 'transparent',
    grid: { top: 8, right: 20, bottom: 8, left: 110 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'none' },
      backgroundColor: 'rgba(11,18,35,0.95)',
      borderColor: 'rgba(255,255,255,0.1)',
      textStyle: { color: '#dce8f8', fontSize: 12 },
    },
    // X axis = value (horizontal bars)
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)', type: 'dashed' } },
      axisLabel: { color: '#3a4f70', fontSize: 10 },
    },
    // Y axis = category (the attack type names)
    yAxis: {
      type: 'category',
      data: types.map(t => t.name),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisTick: { show: false },
      axisLabel: { color: '#7a90b8', fontSize: 10.5 },
    },
    series: [
      // Background (faded total count)
      {
        name: 'Total',
        type: 'bar',
        barMaxWidth: 22,
        data: types.map((t, i) => ({
          value: t.count,
          itemStyle: {
            color:        types[i].color + '33',   // 20% opacity
            borderColor:  types[i].color,
            borderWidth:  1,
            borderRadius: [0, 3, 3, 0],
          }
        })),
        label: {
          show: true,
          position: 'right',
          fontSize: 9,
          color: '#3a4f70',
        },
      },
      // Foreground (blocked count, layered on top)
      {
        name: 'Blocked',
        type: 'bar',
        barMaxWidth: 22,
        barGap: '-100%',    // overlap with the previous series
        data: types.map((t, i) => ({
          value: t.blocked,
          itemStyle: {
            color:        types[i].color,
            borderRadius: [0, 3, 3, 0],
          }
        })),
      }
    ]
  }
})
</script>