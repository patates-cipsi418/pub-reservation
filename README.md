# Google Calendar Viewer — Vue 3 + TypeScript

Lecteur d'événements Google Calendar via iCal (méthode 1, sans clé API).

## Structure du projet

```
pub-reservation/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── package.json
└── src/
    ├── main.ts
    ├── env.d.ts                       # Shims Vue pour TypeScript
    ├── App.vue                        # Composant racine (<script setup lang="ts">)
    ├── assets/
    │   └── main.css                   # Variables CSS + styles globaux
    ├── types/
    │   └── calendar.ts                # Interfaces : CalendarEvent, ICSDate, FilterParams
    ├── components/
    │   ├── EventCard.vue              # Carte d'un événement (typée)
    │   └── CalendarFilters.vue        # Filtres date + tri (defineProps<T> générique)
    └── composables/
        └── useCalendar.ts             # Logique iCal typée + UseCalendarReturn interface
```

## Installation & démarrage

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173

## Vérification des types

```bash
npm run type-check
```

## Build production

```bash
npm run build   # vue-tsc + vite build
```

## Points TypeScript notables

- `CalendarEvent` — interface stricte pour un événement iCal parsé
- `ICSDate` — `{ date: Date; allDay: boolean }` distingue événements horodatés vs. toute la journée
- `UseCalendarReturn` — type de retour explicite du composable
- `defineProps<T>()` et `defineEmits<{...}>()` — syntaxe générique sans runtime
- Casts `$event.target as HTMLInputElement` dans les handlers de template
- Type guard `filter((e): e is CalendarEvent & { start: ICSDate } => !!e.start)` pour éviter les undefined

## Condition requise

Le calendrier doit être **public** :
> Google Calendar → Paramètres du calendrier → Accès aux autorisations → *Rendre disponible au public*
