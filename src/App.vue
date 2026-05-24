<template>
  <div :style="{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }">

    <AppHeader />

    <main style="flex:1; display:flex; flex-direction:column; gap:12px; padding:14px; overflow-y:auto">

      <!-- Row 1: KPI Metric Cards -->
      <div class="metrics-grid">
        <MetricCard
          label="Total Traffic"
          :display-value="formatGb(store.metrics.totalTrafficGb)"
          color="cyan"
          :spark-value="Math.min(store.metrics.totalTrafficGb * 5, 100)"
        />
        <MetricCard
          label="Blocked Threats"
          :display-value="formatCount(store.metrics.blockedThreats)"
          color="green"
          :spark-value="store.metrics.blockRate"
        />
        <MetricCard
          label="Active Connections"
          :display-value="formatCount(store.metrics.activeConnections)"
          color="yellow"
          :spark-value="Math.min(store.metrics.activeConnections / 1000, 100)"
        />
        <MetricCard
          label="Response Time"
          :display-value="formatMs(store.metrics.avgResponseMs)"
          color="purple"
          :spark-value="Math.min(store.metrics.avgResponseMs / 5, 100)"
        />
      </div>

      <!-- Row 2: Network chart + Threat gauge -->
      <div class="row-2">
        <div style="display:flex; flex-direction:column; min-height:0">
          <NetworkChart />
        </div>
        <div style="display:flex; flex-direction:column; min-height:0">
          <ThreatGauge />
        </div>
      </div>

      <!-- Row 3: Attack chart + Candlestick -->
      <div class="row-3">
        <div style="display:flex; flex-direction:column; min-height:0">
          <AttackChart />
        </div>
        <div style="display:flex; flex-direction:column; min-height:0">
          <PacketChart />
        </div>
      </div>

      <!-- Row 4: Activity feed -->
      <ActivityFeed />

    </main>

    <!-- Connecting overlay -->
    <Transition name="fade">
      <div v-if="store.status === 'connecting'" class="overlay">
        <div class="overlay-box">
          <div class="spinner"></div>
          <span style="color:var(--cyan); font-family:var(--font-mono); font-size:0.85rem">
            Connecting to stream…
          </span>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useStreamStore }   from '@/stores/useStreamStore'
import { formatGb, formatCount, formatMs } from '@/utils/formatters'

import AppHeader    from '@/components/layout/AppHeader.vue'
import MetricCard   from '@/components/dashboard/MetricCard.vue'
import ActivityFeed from '@/components/dashboard/ActivityFeed.vue'
import NetworkChart from '@/components/charts/NetworkChart.vue'
import AttackChart  from '@/components/charts/AttackChart.vue'
import ThreatGauge  from '@/components/charts/ThreatGauge.vue'
import PacketChart  from '@/components/charts/PacketChart.vue'

const store = useStreamStore()

onMounted(()   => store.startStream())
onUnmounted(() => store.destroy())
</script>

<style>
/* Import the font */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

/* Grid layouts */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.row-2 {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 12px;
  min-height: 260px;
}

.row-3 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  min-height: 230px;
}

/* Connecting overlay */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(6, 12, 26, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  backdrop-filter: blur(4px);
}
.overlay-box {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--surface);
  border: 1px solid var(--border2);
  border-radius: var(--radius);
  padding: 24px 32px;
}

/* Spinner */
.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--border2);
  border-top-color: var(--cyan);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Fade transition */
.fade-enter-active, .fade-leave-active { transition: opacity 0.4s; }
.fade-enter-from,  .fade-leave-to      { opacity: 0; }

/* Responsive */
@media (max-width: 960px) {
  .metrics-grid { grid-template-columns: repeat(2, 1fr); }
  .row-2        { grid-template-columns: 1fr; }
  .row-3        { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .metrics-grid { grid-template-columns: repeat(2, 1fr); }
}
</style>