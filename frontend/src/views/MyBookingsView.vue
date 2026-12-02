<script setup>
import { ref, onMounted } from 'vue'
import QRCode from 'qrcode'
import { bookingApi } from '../api'
import { errMsg } from '../api/http'
import { rupiah, fmtDateTime, statusColor } from '../utils/format'

const bookings = ref([])
const qr = ref({})
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    bookings.value = (await bookingApi.mine()).data
    for (const b of bookings.value) {
      qr.value[b.id] = await QRCode.toDataURL(b.bookingCode, { margin: 1, width: 160 })
    }
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <h1 class="text-3xl font-bold sm:text-4xl">Tiket saya 🎫</h1>
  <p v-if="loading" class="py-16 text-center text-ink/60">Memuat…</p>
  <p v-else-if="error" class="alert-error mt-4">{{ error }}</p>
  <div v-else-if="!bookings.length" class="py-16 text-center">
    <p class="text-ink/60">Belum ada tiket. Yuk cari event seru dulu!</p>
    <RouterLink to="/" class="btn btn-primary mt-4">Jelajahi event</RouterLink>
  </div>

  <div v-else class="mt-6 grid gap-6 lg:grid-cols-2">
    <article v-for="b in bookings" :key="b.id" class="flex overflow-hidden rounded-3xl border border-line bg-white" style="box-shadow: 0 16px 34px -22px rgba(47, 107, 255, .5)">
      <div class="flex-1 p-5">
        <div class="flex items-center justify-between gap-2">
          <p class="font-mono text-sm font-bold">{{ b.bookingCode }}</p>
          <span class="badge" :class="statusColor(b.status)">{{ b.status }}</span>
        </div>
        <p class="text-xs text-ink/50">Dipesan {{ fmtDateTime(b.bookedAt) }}</p>
        <ul class="mt-3 space-y-2">
          <li v-for="i in b.items" :key="i.id" class="text-sm">
            <RouterLink :to="`/events/${i.eventId}`" class="font-bold hover:text-brand">{{ i.eventTitle }}</RouterLink>
            <p class="text-ink/60">{{ i.quantity }} × {{ i.ticketTypeName }} · {{ rupiah(i.unitPrice) }}</p>
          </li>
        </ul>
        <p class="mt-3 border-t-2 border-dashed border-line pt-3 text-right font-display text-xl font-semibold">{{ rupiah(b.totalAmount) }}</p>
      </div>
      <div class="flex w-40 shrink-0 flex-col items-center justify-center gap-1 border-l-2 border-dashed border-line bg-gradient-to-b from-[#fff0c2] to-[#ffe0c2] p-3">
        <img v-if="qr[b.id]" :src="qr[b.id]" :alt="`QR ${b.bookingCode}`" class="h-28 w-28 rounded-xl bg-white p-1.5" />
        <p class="text-center text-xs font-semibold">Tunjukkan saat check-in</p>
      </div>
    </article>
  </div>
</template>
