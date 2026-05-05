// ─── Types du calendrier ────────────────────────────────────────────────────

/**
 * Représentation d'une date iCal parsée.
 * `allDay` est true pour les événements toute la journée (YYYYMMDD).
 */
export interface ICSDate {
  date: Date
  allDay: boolean
}

/**
 * Un événement issu du parsing d'un fichier iCal (.ics).
 */
export interface CalendarEvent {
  uid?: string
  title?: string
  description?: string
  location?: string
  url?: string
  status?: string
  start?: ICSDate
  end?: ICSDate
}

/**
 * Paramètres de filtrage et de tri pour la liste des événements.
 */
export interface FilterParams {
  from: import('vue').Ref<Date>
  to: import('vue').Ref<Date>
}
