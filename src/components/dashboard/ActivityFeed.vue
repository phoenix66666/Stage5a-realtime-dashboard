<template>
  <div class="card feed-card">
    <div class="chart-header">
      <div class="title-group">
        <span class="chart-title">Live Event Feed</span>
        <span class="live-dot"></span>
        <span class="event-count">{{ store.filteredEvents.length }} events</span>
      </div>
      <!-- Filter -->
      <select class="btn" v-model="severityFilter" style="appearance:none;padding-right:20px">
        <option value="all">All Severity</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
    </div>

    <!-- Column headers -->
    <div class="feed-row feed-header">
      <span>TIME</span>
      <span>SEVERITY</span>
      <span>DESCRIPTION</span>
      <span>SOURCE</span>
      <span>STATUS</span>
    </div>

    <!-- Event rows -->
    <div class="feed-scroll">
      <TransitionGroup name="feed" tag="div">
        <div
          v-for="event in displayEvents"
          :key="event.id"
          class="feed-row feed-data"
          :class="`sev-${event.severity}`"
        >
          <!-- Time -->
          <span class="mono" style="color:var(--text3);font-size:0.72rem">
            {{ formatTimestamp(event.timestamp) }}
          </span>

          <!-- Severity badge -->
          <span :class="`badge badge-${event.severity}`">
            {{ event.severity }}
          </span>

          <!-- Description -->
          <span class="desc" :title="event.description">{{ event.description }}</span>

          <!-- Source IP + country -->
          <span class="mono" style="font-size:0.7rem;color:var(--text2)">
            {{ event.sourceCountry }} {{ event.sourceIp }}
          </span>

          <!-- Blocked / Passed -->
          <span :class="event.blocked ? 'pill-blocked' : 'pill-passed'">
            {{ event.blocked ? '✓ Blocked' : '⚠ Passed' }}
          </span>
        </div>
      </TransitionGroup>

      <div v-if="displayEvents.length === 0" class="empty" style="padding:40px;text-align:center;color:var(--text3)">
        No events match the filter
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStreamStore } from '@/stores/useStreamStore'
import { formatTimestamp } from '@/utils/formatters'
import type { EventSeverity } from '@/types'

const store           = useStreamStore()
const severityFilter  = ref<EventSeverity | 'all'>('all')

// Computed filter + limit to 80 rows (performance)
const displayEvents = computed(() => {
  const events = store.filteredEvents
  const filtered = severityFilter.value === 'all'
    ? events
    : events.filter(e => e.severity === severityFilter.value)
  return filtered.slice(0, 80)
})
</script>

<style scoped>
.feed-card { display: flex; flex-direction: column; max-height: 360px; }
.title-group { display: flex; align-items: center; gap: 10px; }
.live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); animation: pulseDot 2s infinite; }
.event-count { font-size: 0.72rem; color: var(--text3); font-family: var(--font-mono); }
.feed-scroll { flex: 1; overflow-y: auto; }

.feed-row {
  display: grid;
  grid-template-columns: 82px 80px 1fr 150px 90px;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--border);
  font-size: 0.77rem;
}
.feed-header { background: var(--surface2); color: var(--text3); font-size: 0.67rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; position: sticky; top: 0; z-index: 2; }
.feed-data:hover { background: var(--surface2); }
.feed-data { transition: background 0.1s; }

/* Left border by severity */
.sev-critical { border-left: 2px solid var(--red); }
.sev-high     { border-left: 2px solid var(--yellow); }
.sev-medium   { border-left: 2px solid var(--purple); }
.sev-low      { border-left: 2px solid var(--cyan); }
.sev-info     { border-left: 2px solid var(--border2); }

.desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text2); }

.pill-blocked { font-size: 0.67rem; font-weight: 600; padding: 2px 7px; border-radius: 3px; font-family: var(--font-mono); color: var(--green);  background: var(--green-dim); }
.pill-passed  { font-size: 0.67rem; font-weight: 600; padding: 2px 7px; border-radius: 3px; font-family: var(--font-mono); color: var(--yellow); background: var(--yellow-dim); }

/* TransitionGroup animation for new rows sliding in */
.feed-enter-active { transition: all 0.2s ease; }
.feed-enter-from   { opacity: 0; transform: translateY(-6px); }

@media (max-width: 900px) {
  .feed-row { grid-template-columns: 78px 76px 1fr 76px; }
}
</style>