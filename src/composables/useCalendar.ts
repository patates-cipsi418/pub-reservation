/**
 * useCalendar.ts
 * Composable Vue 3 + TypeScript — lecture & parsing iCal Google Calendar
 */

import { ref, computed, type Ref } from 'vue'
import type { CalendarEvent, ICSDate, FilterParams } from '../types/calendar'

const CORS_PROXY = 'https://corsproxy.io/?'

// ─── Utilitaires ────────────────────────────────────────────────────────────

export function extractCalendarId(embedUrl: string): string {
  const url = new URL(embedUrl)
  const src = url.searchParams.get('src')
  if (!src) throw new Error("Paramètre 'src' introuvable dans l'URL.")
  return src
}

export function buildICalUrl(calendarId: string): string {
  return `https://calendar.google.com/calendar/ical/${encodeURIComponent(calendarId)}/public/basic.ics`
}

export function parseICSDate(val: string): ICSDate | null {
  if (!val) return null

  // All-day : YYYYMMDD
  if (/^\d{8}$/.test(val)) {
    return {
      date: new Date(`${val.slice(0, 4)}-${val.slice(4, 6)}-${val.slice(6, 8)}`),
      allDay: true,
    }
  }

  // UTC : YYYYMMDDTHHmmssZ
  if (/^\d{8}T\d{6}Z$/.test(val)) {
    return {
      date: new Date(
        `${val.slice(0, 4)}-${val.slice(4, 6)}-${val.slice(6, 8)}T` +
        `${val.slice(9, 11)}:${val.slice(11, 13)}:${val.slice(13, 15)}Z`
      ),
      allDay: false,
    }
  }

  // Local : YYYYMMDDTHHmmss
  if (/^\d{8}T\d{6}$/.test(val)) {
    return {
      date: new Date(
        `${val.slice(0, 4)}-${val.slice(4, 6)}-${val.slice(6, 8)}T` +
        `${val.slice(9, 11)}:${val.slice(11, 13)}:${val.slice(13, 15)}`
      ),
      allDay: false,
    }
  }

  return null
}

export function parseICS(text: string): CalendarEvent[] {
  const events: CalendarEvent[] = []

  const lines = text
    .replace(/\r\n[ \t]/g, '') // unfold lignes continues RFC 5545
    .replace(/\r\n/g, '\n')
    .split('\n')

  let cur: CalendarEvent | null = null

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      cur = {}
      continue
    }
    if (line === 'END:VEVENT') {
      if (cur) events.push(cur)
      cur = null
      continue
    }
    if (!cur) continue

    const sep = line.indexOf(':')
    if (sep === -1) continue

    const key = line.substring(0, sep).split(';')[0]
    const val = line.substring(sep + 1)

    switch (key) {
      case 'SUMMARY':
        cur.title = val
        break
      case 'DESCRIPTION':
        cur.description = val
          .replace(/\\n/g, '\n')
          .replace(/\\,/g, ',')
          .replace(/\\/g, '')
        break
      case 'LOCATION':
        cur.location = val
        break
      case 'DTSTART':
        cur.start = parseICSDate(val) ?? undefined
        break
      case 'DTEND':
        cur.end = parseICSDate(val) ?? undefined
        break
      case 'UID':
        cur.uid = val
        break
      case 'URL':
        cur.url = val
        break
      case 'STATUS':
        cur.status = val
        break
    }
  }

  return events
}

// ─── Composable ─────────────────────────────────────────────────────────────

export interface UseCalendarReturn {
  events: Ref<CalendarEvent[]>
  loading: Ref<boolean>
  error: Ref<string | null>
  calendarId: Ref<string | null>
  totalCount: Ref<number>
  load: (embedUrl: string) => Promise<void>
  filteredAndSorted: (params: FilterParams) => import('vue').ComputedRef<CalendarEvent[]>
}

export function useCalendar(): UseCalendarReturn {
  const events     = ref<CalendarEvent[]>([])
  const loading    = ref<boolean>(false)
  const error      = ref<string | null>(null)
  const calendarId = ref<string | null>(null)
  const totalCount = ref<number>(0)

  async function load(embedUrl: string): Promise<void> {
    loading.value = true
    error.value   = null
    events.value  = []

    try {
      calendarId.value = extractCalendarId(embedUrl)
      const icalUrl    = buildICalUrl(calendarId.value)
      const fetchUrl   = CORS_PROXY + encodeURIComponent(icalUrl)

      const res = await fetch(fetchUrl)
      if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`)

      const text = await res.text()
      if (!text.includes('BEGIN:VCALENDAR'))
        throw new Error('Le calendrier doit être public (accès non autorisé).')

      const parsed     = parseICS(text)
      events.value     = parsed
      totalCount.value = parsed.length
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      loading.value = false
    }
  }

  function filteredAndSorted({ from, to }: FilterParams) {
    return computed<CalendarEvent[]>(() => {
      let list = events.value.filter((e): e is CalendarEvent & { start: ICSDate } => !!e.start)

      if (from.value) {
        const f = from.value
        list = list.filter(e => e.start.date >= f)
      }
      if (to.value) {
        const t = to.value
        list = list.filter(e => e.start.date <= t)
      }

      return [...list].sort((a, b) =>
        a.start.date.getTime() - b.start.date.getTime()
      )
    })
  }

  return { events, loading, error, calendarId, totalCount, load, filteredAndSorted }
}
