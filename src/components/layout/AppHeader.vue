<template>
  <header>
    <nav class="nav-inner">
      <!-- Logo -->
      <div class="logo">
        <span style="color:var(--cyan)">◈</span>
        CyberWatch
      </div>

      <!-- Status -->
      <div class="status-pill" :class="`status-${store.status}`">
        <span class="status-dot"></span>
        {{ statusLabel }}
      </div>

      <!-- Time range selector -->
      <div class="range-group">
        <button
          v-for="r in timeRanges"
          :key="r.value"
          class="btn"
          :class="{ active: store.timeRange === r.value }"
          @click="store.setTimeRange(r.value)"
        >{{ r.label }}</button>
      </div>

      <!-- Actions -->
      <div class="actions">
        <button
          class="btn"
          :class="store.isPaused ? 'btn-green' : 'btn-red'"
          @click="store.togglePause()"
          :title="store.isPaused ? 'Resume stream' : 'Pause stream'"
        >
          {{ store.isPaused ? '▶ Resume' : '⏸ Pause' }}
        </button>

        <button class="btn btn-icon" @click="store.clearEvents()" title="Clear events">🗑</button>
        <button class="btn btn-icon" @click="store.toggleTheme()" title="Toggle theme">
          {{ store.isDark ? '☀' : '🌙' }}
        </button>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'
import type { TimeRange } from '@/types'

const store = useStreamStore()

const timeRanges: { label: string; value: TimeRange }[] = [
  { label: 'LIVE', value: 'live'  },
  { label: '1 min', value: '1m'  },
  { label: '5 min', value: '5m'  },
  { label: '15 min', value: '15m' },
]

const statusLabel = computed(() => ({
  connecting: 'Connecting…',
  live:       'Stream Live',
  paused:     'Paused',
  error:      'Error',
}[store.status]))
</script>

<style scoped>
header {
  height: 56px;
  background: var(--bg2);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 50;
  flex-shrink: 0;
}
.nav-inner {
  max-width: 100%;
  height: 100%;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.logo { font-family: var(--font-mono); font-size: 0.95rem; font-weight: 700; display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.status-pill { display: flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 100px; font-size: 0.75rem; font-weight: 600; border: 1px solid var(--border2); }
.status-live    { border-color: var(--green);  color: var(--green);  background: var(--green-dim);  }
.status-paused  { border-color: var(--yellow); color: var(--yellow); background: var(--yellow-dim); }
.status-connecting { border-color: var(--cyan);  color: var(--cyan);  background: var(--cyan-dim);  }
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: pulseDot 2s infinite; }
.range-group { display: flex; gap: 3px; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 3px; flex-shrink: 0; }
.range-group .btn { border: none; background: transparent; font-size: 0.72rem; padding: 4px 8px; border-radius: 3px; }
.range-group .btn.active { background: var(--cyan-dim); color: var(--cyan); }
.actions { display: flex; gap: 8px; margin-left: auto; }
.btn-green { border-color: var(--green);  color: var(--green);  }
.btn-red   { border-color: var(--red);    color: var(--red);    }
.btn-icon  { padding: 6px; width: 30px; height: 30px; justify-content: center; }
</style>