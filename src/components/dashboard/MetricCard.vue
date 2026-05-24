<template>
  <div class="card metric-card" :style="`--accent: var(--${color})`">
    <!-- Top accent bar -->
    <div class="top-bar"></div>

    <div class="inner">
      <!-- Label -->
      <div class="label">{{ label }}</div>

      <!-- Value — :key forces Vue to re-render when value changes, triggering animation -->
      <div :key="value" class="value mono animate-count">{{ value }}</div>

      <!-- Spark bar -->
      <div class="spark-track">
        <div
          class="spark-fill"
          :style="{ width: `${clamp(spark, 0, 100)}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max)
}

defineProps<{
  label: string
  value: string
  color: 'cyan' | 'green' | 'yellow' | 'purple' | 'red'
  spark?: number    // 0–100, width of the spark bar
}>()
</script>

<style scoped>
.metric-card { position: relative; }

.top-bar {
  height: 2px;
  background: var(--accent);
  opacity: 0.8;
}

.inner { padding: 14px 16px 12px; }

.label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text2);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 10px;
}

.value {
  font-size: 1.7rem;
  font-weight: 700;
  line-height: 1;
  color: var(--text);
  letter-spacing: -0.03em;
  margin-bottom: 12px;
}

.mono { font-family: var(--font-mono); }

/* The :key trick — when value changes, the element remounts = animation re-triggers */
@keyframes countUp {
  from { opacity: 0.4; transform: scale(0.97); }
  to   { opacity: 1;   transform: scale(1); }
}
.animate-count { animation: countUp 0.3s ease; }

.spark-track {
  height: 3px;
  background: var(--border2);
  border-radius: 2px;
  overflow: hidden;
}
.spark-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.6s ease;
  opacity: 0.8;
}
</style>