<script setup>
import { ref, computed, onMounted } from 'vue'
import { eventApi, getCategories } from '../api'
import { errMsg } from '../api/http'
import EventCard from '../components/EventCard.vue'
import { emojiFor } from '../utils/theme'

const events = ref([])
const categories = ref([])
const q = ref('')
const cat = ref(null)
const upcomingOnly = ref(true)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [ev, cats] = await Promise.all([eventApi.published(), getCategories()])
    events.value = ev.data
    categories.value = cats
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
})

const today = new Date().toISOString().slice(0, 10)
const evSection = ref(null)
const scrollToEvents = () => evSection.value?.scrollIntoView({ behavior: 'smooth' })

const filtered = computed(() =>
  events.value
    .filter((e) => (!cat.value || e.categoryId === cat.value))
    .filter((e) => !upcomingOnly.value || e.eventDate >= today)
    .filter((e) => {
      const t = q.value.trim().toLowerCase()
      return !t || e.title.toLowerCase().includes(t) || e.location.toLowerCase().includes(t)
    })
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
)
</script>

<template>
  <section class="relative grid items-center gap-6 py-8 md:grid-cols-[1.15fr_.85fr]">
    <svg class="orn float-a left-[-8px] top-1" width="44" height="44" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#ffc247" /></svg>
    <svg class="orn float-b left-[50%] top-0 hidden md:block" width="70" height="26" viewBox="0 0 70 26"><path d="M2 20c8-16 14 8 22-8s14 8 22-8 14 8 22-4" fill="none" stroke="#5ec8ff" stroke-width="5" stroke-linecap="round" /></svg>
    <svg class="orn spin-slow bottom-0 left-[44%] hidden md:block" width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="21" fill="none" stroke="#b58cff" stroke-width="7" stroke-dasharray="9 8" /></svg>
    <div>
      <span class="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold" style="box-shadow: 0 6px 14px -10px rgba(43,50,82,.5)">🎉 Ribuan event menunggumu</span>
      <h1 class="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl">Cari event seru, <span class="text-brand">pesan tiketnya</span>, lalu berangkat!</h1>
      <p class="mb-6 mt-4 max-w-lg text-lg text-ink/65">Konser, workshop, festival, sampai lomba lari. Semua ada di satu tempat, tanpa ribet.</p>
      <div class="flex max-w-xl gap-2 rounded-full border border-line bg-white p-2 pl-5" style="box-shadow: 0 18px 36px -20px rgba(47,107,255,.55)">
        <input v-model="q" type="search" placeholder="Cari event, band, atau kota…" aria-label="Cari event" class="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        <button class="btn btn-primary" @click="scrollToEvents">Cari event</button>
      </div>
    </div>
    <div class="relative hidden h-[340px] md:block">
      <div class="absolute right-[4%] top-[-2%] z-10 grid h-24 w-24 rotate-12 place-items-center rounded-full bg-pink text-center font-display text-sm font-semibold leading-tight text-white" style="box-shadow: 0 14px 24px -12px rgba(255,107,107,.8)">Tiket<br />mulai<br />Rp0</div>
      <div class="absolute left-[4%] top-[4%] w-56 -rotate-[7deg] rounded-3xl bg-white p-3" style="box-shadow: 0 24px 40px -22px rgba(47,107,255,.6)"><div class="grid h-24 place-items-center rounded-2xl bg-gradient-to-br from-[#cfe0ff] to-[#e6dcff] text-5xl">🎸</div><b class="mt-2 block font-display text-lg">Indie Fest</b><small class="text-ink/60">Konser · Jakarta</small></div>
      <div class="absolute right-0 top-[32%] w-56 rotate-[6deg] rounded-3xl bg-white p-3" style="box-shadow: 0 24px 40px -22px rgba(46,196,166,.6)"><div class="grid h-24 place-items-center rounded-2xl bg-gradient-to-br from-[#d0f4ea] to-[#d6ecff] text-5xl">💻</div><b class="mt-2 block font-display text-lg">Tech Conf</b><small class="text-ink/60">Workshop · BSD</small></div>
      <div class="absolute bottom-0 left-[12%] w-56 -rotate-2 rounded-3xl bg-white p-3" style="box-shadow: 0 24px 40px -22px rgba(255,159,67,.65)"><div class="grid h-24 place-items-center rounded-2xl bg-gradient-to-br from-[#fff0c2] to-[#ffe0c2] text-5xl">🍜</div><b class="mt-2 block font-display text-lg">Jajan Fest</b><small class="text-ink/60">Kuliner · Jakarta</small></div>
      <svg class="orn float-a right-[16%] top-0" width="34" height="34" viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="#2ec4a6" /></svg>
      <svg class="orn float-b bottom-[8%] right-[3%]" width="34" height="34" viewBox="0 0 36 36"><path d="M18 4v28M4 18h28" stroke="#ff9f43" stroke-width="7" stroke-linecap="round" /></svg>
    </div>
  </section>

  <div class="marquee -mx-4 my-8 -rotate-1 bg-gradient-to-r from-[#fff0c2] via-[#ffd8e4] to-[#d6ecff] font-display text-lg font-semibold" aria-hidden="true">
    <div class="py-3">🎸 Konser ✦ 💻 Workshop ✦ 🎨 Pameran ✦ 🏃 Lari ✦ 🍜 Kuliner ✦ 🎤 Stand-up ✦ 🎸 Konser ✦ 💻 Workshop ✦ 🎨 Pameran ✦ 🏃 Lari ✦ 🍜 Kuliner ✦ 🎤 Stand-up ✦&nbsp;</div>
  </div>

  <div class="mb-4 flex items-end justify-between gap-2">
    <h2 class="text-2xl sm:text-3xl">Mau cari apa hari ini?</h2>
    <button v-if="cat" class="btn btn-sm" @click="cat = null">Hapus filter</button>
  </div>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
    <button v-for="(c, i) in categories" :key="c.id" class="tile" :class="{ on: cat === c.id }" @click="cat = cat === c.id ? null : c.id">
      <i :style="{ background: cat === c.id ? 'rgba(255,255,255,.25)' : ['#e3ecff', '#d9f5ee', '#ffe3dc', '#fff1cc', '#ece3ff', '#dcf2ff'][i % 6] }">{{ emojiFor(c.name) }}</i>{{ c.name }}
    </button>
  </div>

  <div ref="evSection" class="mb-5 mt-12 flex flex-wrap items-end justify-between gap-2">
    <h2 class="text-2xl sm:text-3xl">Lagi ramai dibicarakan</h2>
    <label class="flex items-center gap-2 text-sm font-medium"><input v-model="upcomingOnly" type="checkbox" class="accent-brand" /> Yang akan datang saja</label>
  </div>

  <p v-if="loading" class="py-16 text-center text-ink/60">Memuat event…</p>
  <p v-else-if="error" class="alert-error">{{ error }}</p>
  <p v-else-if="!filtered.length" class="py-16 text-center text-ink/60">Belum ada yang cocok. Coba kata kunci atau kategori lain.</p>
  <div v-else class="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    <EventCard v-for="e in filtered" :key="e.id" :event="e" />
  </div>

  <section class="mt-16">
    <h2 class="text-center text-2xl sm:text-3xl">Dapat tiket cuma 3 langkah</h2>
    <div class="mt-6 grid gap-5 md:grid-cols-3">
      <div v-for="s in [['1', '🔎', 'Cari event', 'Telusuri berdasarkan kategori, nama, atau lokasi.', '#e3ecff'], ['2', '🎟️', 'Pilih tiket', 'Tentukan jenis dan jumlah tiket, lalu pesan.', '#fff1cc'], ['3', '📱', 'Tunjukkan QR', 'Tiketmu tersimpan di akun, siap dipindai saat masuk.', '#d9f5ee']]" :key="s[0]" class="relative rounded-3xl p-6" :style="{ background: s[4] }">
        <span class="absolute right-5 top-4 font-display text-5xl font-bold text-white/80">{{ s[0] }}</span>
        <span class="text-4xl">{{ s[1] }}</span>
        <h3 class="mt-3 text-xl">{{ s[2] }}</h3>
        <p class="mt-1 text-sm text-ink/70">{{ s[3] }}</p>
      </div>
    </div>
  </section>
</template>
