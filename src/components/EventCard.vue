<script setup lang="ts">
import type { CalendarEvent } from '../types/calendar'

const props = defineProps<{
  event: CalendarEvent
}>()

const MONTHS: readonly string[] = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc']
const DAYS: readonly string[]   = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']

function formatTime(d: Date): string {
  return d.toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })
}

const ev = props.event
const d  = ev.start?.date

const dayNum  = d ? String(d.getDate()).padStart(2, '0') : '--'
const month   = d ? MONTHS[d.getMonth()] : ''
const weekday = d ? DAYS[d.getDay()] : ''

let timeStr = ''
if (ev.start && !ev.start.allDay) {
  timeStr = formatTime(ev.start.date)
  if (ev.end && !ev.end.allDay) {
    timeStr += ' → ' + formatTime(ev.end.date)
  }
}
</script>

<template>
  <div class="card">
    <div class="date-block">
      <!-- <span class="month">{{ month }}</span>
      <span class="day">{{ dayNum }}</span>
      <span class="weekday">{{ weekday }}</span> -->
    </div>

    <div class="body">
      <div class="title-row">
        <span class="title">{{ event.title || '(Sans titre)' }}</span>
        <span v-if="event.start?.allDay" class="badge">journée</span>
        <span v-if="event.status === 'CANCELLED'" class="badge danger">annulé</span>
      </div>

      <p v-if="timeStr" class="meta">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/>
          <path d="M8 5v3.5l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        {{ timeStr }}
      </p>

      <p v-if="event.location" class="meta">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 1.5C5.51 1.5 3.5 3.51 3.5 6c0 3.75 4.5 8.5 4.5 8.5s4.5-4.75 4.5-8.5C12.5 3.51 10.49 1.5 8 1.5z" stroke="currentColor" stroke-width="1.5"/>
          <circle cx="8" cy="6" r="1.5" stroke="currentColor" stroke-width="1.5"/>
        </svg>
        {{ event.location }}
      </p>

      <p v-if="event.description" class="desc">
        {{ event.description.length > 200
            ? event.description.slice(0, 200) + '…'
            : event.description }}
      </p>

      <a v-if="event.url" :href="event.url" target="_blank" rel="noopener" class="link">
        Voir l'événement →
      </a>
    </div>
    <div>Table</div>
  </div>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: row;
  gap: 8px;
  background: var(--c-surface);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  padding: 14px 18px;
}

.date-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--c-surface-2);
  border-radius: var(--radius-md);
  padding: 8px 4px;
  text-align: center;
  width: 48px;
}

.month {
  font-size: 10px;
  color: var(--c-accent);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 500;
}

.day {
  font-size: 24px;
  font-weight: 500;
  line-height: 1.1;
  color: var(--c-text);
}

.weekday {
  font-size: 10px;
  color: var(--c-text-muted);
}

.body {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: 0px;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 0px;
  flex-wrap: wrap;
}

.title {
  font-size: 14px;
  font-weight: 500;
  color: var(--c-text);
}

.badge {
  font-size: 10px;
  padding: 2px 2px;
  border-radius: 99px;
  background: var(--c-accent-dim);
  color: var(--c-accent);
  font-weight: 500;
  letter-spacing: 0.04em;
}

.badge.danger {
  background: rgba(224, 90, 90, 0.12);
  color: var(--c-danger);
}

.meta {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  color: var(--c-text-muted);
}

.meta svg {
  flex-shrink: 0;
  opacity: 0.7;
}

.desc {
  font-size: 12px;
  color: var(--c-text-muted);
  line-height: 1.55;
  margin-top: 2px;
  white-space: pre-wrap;
}

.link {
  font-size: 12px;
  color: var(--c-info);
  text-decoration: none;
  margin-top: 2px;
}

</style>
