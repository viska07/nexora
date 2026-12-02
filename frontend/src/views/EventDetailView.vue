<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { eventApi, ticketApi, bookingApi } from '../api'
import { errMsg } from '../api/http'
import { useAuthStore } from '../stores/auth'
import { rupiah, fmtDate, fmtTime, isBookable } from '../utils/format'
import { eventTheme } from '../utils/theme'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const event = ref(null)
const tickets = ref([])
const ticketsLocked = ref(false)
const qty = reactive({})
const loading = ref(true)
const booking = ref(false)
const error = ref('')

onMounted(async () => {
  try {
    event.value = (await eventApi.byId(route.params.id)).data
  } catch (e) {
    error.value = e.response?.status === 404 ? 'Event tidak ditemukan.' : errMsg(e)
    loading.value = false
    return
  }
  try {
    tickets.value = (await ticketApi.byEvent(route.params.id)).data
  } catch (e) {
    // Endpoint tiket butuh login (kecuali backend sudah di-patch, lihat BACKEND_PATCH.md)
    if ([401, 403].includes(e.response?.status)) ticketsLocked.value = true
    else error.value = errMsg(e)
  }
  loading.value = false
})

const theme = computed(() => (event.value ? eventTheme(event.value) : null))
const stubColors = ['#2f6bff', '#ff6b6b', '#2ec4a6']
const canBook = computed(() => isBookable(event.value))
const total = computed(() => tickets.value.reduce((s, t) => s + (qty[t.id] || 0) * Number(t.price), 0))
const count = computed(() => Object.values(qty).reduce((s, n) => s + n, 0))

function change(t, delta) {
  const next = Math.min(t.availableQuantity, Math.max(0, (qty[t.id] || 0) + delta))
  qty[t.id] = next
}

async function book() {
  if (!auth.isLoggedIn) return router.push({ name: 'login', query: { redirect: route.fullPath } })
  error.value = ''
  booking.value = true
  const items = Object.fromEntries(Object.entries(qty).filter(([, n]) => n > 0))
  try {
    await bookingApi.create(items)
    router.push('/my-bookings')
  } catch (e) {
    error.value = errMsg(e)
    try { tickets.value = (await ticketApi.byEvent(route.params.id)).data } catch { /* abaikan */ }
  } finally {
    booking.value = false
  }
}
</script>

<template>
  <p v-if="loading" class="py-16 text-center text-ink/60">Memuat…</p>
  <p v-else-if="!event" class="alert-error">{{ error }}</p>

  <div v-else>
    <RouterLink to="/" class="btn btn-sm">← Semua event</RouterLink>
    <div class="mt-3 grid gap-8 lg:grid-cols-[1fr_390px]">
      <article>
        <div class="banner relative mb-5 mt-3 grid h-64 place-items-center overflow-hidden rounded-[32px] sm:h-72" :style="{ background: theme.bg }">
          <img v-if="event.image" :src="event.image" :alt="event.title" class="absolute inset-0 h-full w-full object-cover" @error="$event.target.style.display = 'none'" />
          <span v-else class="emoji-big text-[120px]">{{ theme.emoji }}</span>
        </div>
        <span class="badge text-white" :style="{ background: theme.accent }">{{ event.categoryName }}</span>
        <h1 class="mt-3 text-3xl font-bold sm:text-4xl">{{ event.title }}</h1>

        <div class="my-5 grid gap-3 sm:grid-cols-2">
          <div v-for="r in [['📅', '#fff1cc', 'Tanggal', fmtDate(event.eventDate)], ['⏰', '#d9f5ee', 'Waktu', `${fmtTime(event.startTime)} – ${fmtTime(event.endTime)}`], ['📍', '#ffe3dc', 'Lokasi', event.location], ['🎤', '#ece3ff', 'Penyelenggara', event.organizerName]]" :key="r[2]" class="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <i class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl not-italic" :style="{ background: r[1] }">{{ r[0] }}</i>
            <div><small class="block text-xs text-ink/60">{{ r[2] }}</small><b class="text-sm">{{ r[3] }}</b></div>
          </div>
        </div>

        <h2 class="mt-6 text-xl">Tentang event</h2>
        <p class="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-ink/85">{{ event.description }}</p>
      </article>

      <aside class="lg:sticky lg:top-24 lg:self-start">
        <div class="panel">
          <h2 class="text-xl">🎟️ Pilih tiket</h2>

          <p v-if="event.status !== 'PUBLISHED'" class="alert-error mt-3">Event ini belum dipublikasikan.</p>
          <p v-else-if="!canBook" class="alert-error mt-3">Pemesanan untuk event ini sudah ditutup.</p>

          <p v-if="ticketsLocked" class="mt-3 text-sm text-ink/70">
            <RouterLink :to="{ name: 'login', query: { redirect: route.fullPath } }" class="font-bold text-brand underline">Masuk</RouterLink>
            dulu untuk melihat jenis tiket dan harga.
          </p>
          <p v-else-if="!tickets.length" class="mt-3 text-sm text-ink/60">Belum ada tiket yang dijual untuk event ini.</p>

          <div v-for="(t, i) in tickets" :key="t.id" class="tk-stub mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line bg-paper p-3" :style="{ '--c': stubColors[i % 3] }">
            <div>
              <p class="font-bold">{{ t.name }}</p>
              <p v-if="t.description" class="text-xs text-ink/60">{{ t.description }}</p>
              <p class="mt-0.5 font-display text-lg font-semibold text-brand">{{ rupiah(t.price) }}</p>
              <p class="text-xs" :class="t.availableQuantity ? 'text-ink/50' : 'font-bold text-red-600'">{{ t.availableQuantity ? `Sisa ${t.availableQuantity}` : 'Habis' }}</p>
            </div>
            <div v-if="canBook && !['ORGANIZER', 'ADMIN'].includes(auth.role)" class="flex items-center gap-2">
              <button class="btn btn-sm !px-3" :disabled="!qty[t.id]" :aria-label="`Kurangi ${t.name}`" @click="change(t, -1)">−</button>
              <span class="w-5 text-center text-sm font-bold">{{ qty[t.id] || 0 }}</span>
              <button class="btn btn-sm !px-3" :disabled="(qty[t.id] || 0) >= t.availableQuantity" :aria-label="`Tambah ${t.name}`" @click="change(t, 1)">+</button>
            </div>
          </div>

          <template v-if="canBook && tickets.length && !['ORGANIZER', 'ADMIN'].includes(auth.role)">
            <div class="mt-4 flex items-center justify-between border-t-2 border-dashed border-line pt-4">
              <span class="text-sm text-ink/70">Total · {{ count }} tiket</span>
              <span class="font-display text-xl font-semibold">{{ rupiah(total) }}</span>
            </div>
            <p v-if="error" class="alert-error mt-3">{{ error }}</p>
            <button class="btn btn-pink mt-3 w-full !py-3" :disabled="!count || booking" @click="book">
              {{ booking ? 'Memproses…' : auth.isLoggedIn ? 'Pesan tiket' : 'Masuk untuk memesan' }}
            </button>
          </template>
          <p v-else-if="auth.role === 'ORGANIZER' || auth.role === 'ADMIN'" class="mt-3 text-xs text-ink/60">Hanya akun peserta (attendee) yang bisa memesan tiket.</p>
        </div>
      </aside>
    </div>
  </div>
</template>
