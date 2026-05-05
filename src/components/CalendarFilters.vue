<script setup lang="ts">
defineProps<{
  from: Date
  count: number
  total: number
}>()

const emit = defineEmits<{
  'update:from':    [value: Date]
}>()

function setToday(): void {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  emit('update:from', new Date())
}

function setPreviousDay(from: Date): void {
  const d = new Date(from)
  d.setDate(d.getDate() - 1)
  emit('update:from', d)
}

function setNextDay(from: Date): void {
  const d = new Date(from)
  d.setDate(d.getDate() + 1)
  emit('update:from', d)
}

function setDate(date: Date | null): void {
  if (date) {
    console.log('Setting date to', date.getUTCDate(), date.getUTCMonth(), date.getUTCFullYear())
     // force UTC conversion to avoid timezone issues

    emit('update:from', new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  }
}
</script>

<template>
  <div class="filters">
    <div class="filter-row">
      <div class="field">
        <label>De</label>
        <div>
        <input
          type="date"
          :value="from.toISOString().split('T')[0]"
          @input="setDate(($event.target as HTMLInputElement).valueAsDate)"
        />
          
        <button @click="setPreviousDay(from)">Jour précédent</button>
        <button @click="setToday()">Aujourd'hui</button>
        <button @click="setNextDay(from)">Jour suivant</button>
        </div>
      </div>
      <div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.filter-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 140px;
}

.field button {
  font-size: 11px;
  color: var(--c-text-muted);
  background: none;
  border: none;
  cursor: pointer;
}

.field label {
  font-size: 11px;
  color: var(--c-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.07em;
}

.count {
  font-size: 12px;
  color: var(--c-text-muted);
}
</style>
