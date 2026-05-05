<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCalendar } from './composables/useCalendar'
import type { CalendarEvent } from './types/calendar'
import EventCard from './components/EventCard.vue'
import CalendarFilters from './components/CalendarFilters.vue'

const { events, loading, error, totalCount, load, filteredAndSorted } = useCalendar()

const urlInput = ref<string>('https://calendar.google.com/calendar/u/0/embed?src=c_53ae943b843333bab36d9e11a63a0f18d3770bcd4a4a9e8fc63765ecc7a94d29@group.calendar.google.com&ctz=America/Toronto&pli=1&hl=')
const startingHour = 4
const today = new Date()
today.setHours(0, 0, 0, 0)
const date = ref<Date>(today)
  // from 7am of date to 7am of date t+1
const from = computed<Date>(() => {
  const d = new Date(date.value)
  d.setHours(startingHour, 0, 0, 0)
  return d
})
const to = computed<Date>(() => {
  const d = new Date(date.value)
  d.setDate(d.getDate() + 1)
  d.setHours(startingHour, 0, 0, 0)
  return d
})



const filtered = filteredAndSorted({ from, to })

function eventKey(ev: CalendarEvent): string {
  return ev.uid ?? `${ev.title ?? ''}-${ev.start?.date.getTime() ?? 0}`
}

async function handleLoad(): Promise<void> {
  if (!urlInput.value.trim()) return
  await load(urlInput.value.trim())
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Enter') void handleLoad()
}

function print(): void {
  window.print()
}

handleLoad()

</script>

<template>
  <div class="app">
    <header class="header">
      <div class="logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="4" width="18" height="17" rx="3" stroke="currentColor" stroke-width="1.5"/>
          <path d="M3 9h18" stroke="currentColor" stroke-width="1.5"/>
          <path d="M8 2v4M16 2v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="8.5" cy="14" r="1" fill="currentColor"/>
          <circle cx="12" cy="14" r="1" fill="currentColor"/>
          <circle cx="15.5" cy="14" r="1" fill="currentColor"/>
        </svg>
        <span>Réservation {{ date.toLocaleDateString('fr-FR') }}</span>
      </div>
      <div>
        <button @click="print()" class="no-print">Imprimer</button>
      </div>
    </header>

    <main class="main">

      <!-- <section class="url-section">
        <p class="label">URL Google Calendar (embed)</p>
        <div class="url-row">
          <input
            v-model="urlInput"
            type="text"
            placeholder="https://calendar.google.com/calendar/u/0/embed?src=...@group.calendar.google.com&ctz=..."
            @keydown="onKeydown"
            :disabled="loading"
          />
          <button @click="handleLoad" :disabled="loading || !urlInput.trim()">
            {{ loading ? 'Chargement…' : 'Charger' }}
          </button>
        </div>
        <p class="hint">
          Le calendrier doit être public :
          <em>Paramètres du calendrier → Accès aux autorisations → Rendre disponible au public</em>
        </p>
      </section> -->

      <div v-if="error" class="error-box">
        <strong>Erreur :</strong> {{ error }}
      </div>

      <template v-if="events.length > 0">
        <CalendarFilters
          v-model:from="date"
          :count="filtered.length"
          :total="totalCount"
          class="no-print"
        />

        <div v-if="filtered.length === 0" class="empty">
          Aucun événement pour cette période.
        </div>

        <TransitionGroup name="list" tag="div" class="event-list">
          <EventCard
            v-for="ev in filtered"
            :key="eventKey(ev)"
            :event="ev"
          />
        </TransitionGroup>
      </template>

      <div v-else-if="!loading && !error" class="placeholder">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" opacity="0.2">
          <rect x="3" y="4" width="18" height="17" rx="3" stroke="currentColor" stroke-width="1.2"/>
          <path d="M3 9h18" stroke="currentColor" stroke-width="1.2"/>
          <path d="M8 2v4M16 2v4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
        <p>Collez une URL embed pour afficher les événements</p>
      </div>

    </main>
  </div>
</template>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  padding: 20px 32px;
  border-bottom: 1px solid var(--c-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: row;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 500;
  color: var(--c-accent);
}

.main {
  max-width: 760px;
  width: 100%;
  margin: 0 auto;
  padding: 36px 24px 80px;
}

.url-section { margin-bottom: 28px; }

.label {
  font-size: 11px;
  color: var(--c-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 8px;
}

.url-row { display: flex; gap: 8px; }
.url-row input { flex: 1; }

.hint {
  font-size: 12px;
  color: var(--c-text-faint);
  margin-top: 8px;
  line-height: 1.55;
}
.hint em { font-style: normal; color: var(--c-text-muted); }

.error-box {
  background: rgba(224, 90, 90, 0.08);
  border: 1px solid rgba(224, 90, 90, 0.2);
  border-radius: var(--radius-md);
  padding: 12px 16px;
  font-size: 13px;
  color: var(--c-danger);
  margin-bottom: 24px;
}

.event-list { display: flex; flex-direction: column; gap: 2px; }

.empty {
  text-align: center;
  padding: 48px 0;
  color: var(--c-text-muted);
  font-size: 14px;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px 0;
  color: var(--c-text-muted);
  font-size: 14px;
}
</style>
