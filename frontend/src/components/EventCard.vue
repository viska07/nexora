<script setup>
import { computed } from 'vue'
import { eventTheme, dayMonth } from '../utils/theme'
import { fmtTime } from '../utils/format'

const props = defineProps({ event: { type: Object, required: true } })
const t = computed(() => eventTheme(props.event))
const dm = computed(() => dayMonth(props.event.eventDate))
</script>

<template>
  <RouterLink :to="`/events/${event.id}`" class="ecard">
    <div class="ecard-img relative grid h-40 place-items-center overflow-hidden" :style="{ background: t.bg }">
      <img v-if="event.image" :src="event.image" :alt="event.title" class="absolute inset-0 h-full w-full object-cover" loading="lazy" @error="$event.target.style.display = 'none'" />
      <div class="absolute left-3 top-3 z-10 rounded-2xl bg-white px-2.5 py-1 text-center leading-none" style="box-shadow: 0 6px 14px -6px rgba(43, 50, 82, .35)">
        <b class="block font-display text-lg">{{ dm.day }}</b><small class="text-[11px] font-semibold text-ink/60">{{ dm.mon }}</small>
      </div>
      <span v-if="!event.image" class="emoji-big text-7xl">{{ t.emoji }}</span>
    </div>
    <div class="flex flex-1 flex-col gap-1.5 p-4">
      <span class="self-start rounded-full px-2.5 py-0.5 text-xs font-bold text-white" :style="{ background: t.accent }">{{ event.categoryName }}</span>
      <h3 class="text-lg leading-snug">{{ event.title }}</h3>
      <p class="text-sm text-ink/60">📍 {{ event.location }}</p>
      <p class="mt-auto pt-1 text-xs text-ink/50">{{ fmtTime(event.startTime) }} · {{ event.organizerName }}</p>
    </div>
  </RouterLink>
</template>
