<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { eventApi, ticketApi, bookingApi } from '../api'
import { errMsg } from '../api/http'
import { rupiah, fmtDateTime, statusColor } from '../utils/format'

const route = useRoute()
const id = Number(route.params.id)

const event = ref(null)
const tickets = ref([])
const stats = ref(null)
const participants = ref([])
const editingId = ref(null)
const form = reactive({ name: '', description: '', price: 0, quota: 1 })
const error = ref('')
const ok = ref('')

async function load() {
  try {
    event.value = (await eventApi.byId(id)).data
    tickets.value = (await ticketApi.byEvent(id)).data
    const [s, p] = await Promise.all([bookingApi.stats(id), bookingApi.byEvent(id)])
    stats.value = s.data
    participants.value = p.data
  } catch (e) {
    error.value = errMsg(e)
  }
}
onMounted(load)

function reset() {
  editingId.value = null
  Object.assign(form, { name: '', description: '', price: 0, quota: 1 })
}
function edit(t) {
  editingId.value = t.id
  Object.assign(form, { name: t.name, description: t.description || '', price: t.price, quota: t.quota })
}

async function save() {
  error.value = ok.value = ''
  const body = { eventId: id, name: form.name, description: form.description, price: Number(form.price), quota: Number(form.quota) }
  try {
    if (editingId.value) await ticketApi.update(editingId.value, body)
    else await ticketApi.create(body)
    ok.value = editingId.value ? 'Tiket diperbarui.' : 'Tiket ditambahkan.'
    reset()
    await load()
  } catch (e) {
    error.value = errMsg(e)
  }
}

async function remove(t) {
  if (!confirm(`Hapus tiket "${t.name}"?`)) return
  error.value = ok.value = ''
  try { await ticketApi.remove(t.id); await load() } catch (e) { error.value = errMsg(e) }
}
</script>

<template>
  <RouterLink to="/organizer" class="text-sm text-brand underline">← Kembali ke event saya</RouterLink>
  <template v-if="event">
    <div class="mt-2 flex flex-wrap items-center gap-3">
      <h1 class="text-3xl font-bold">{{ event.title }}</h1>
      <span class="badge" :class="statusColor(event.status)">{{ event.status }}</span>
    </div>

    <p v-if="error" class="alert-error mt-4">{{ error }}</p>
    <p v-if="ok" class="alert-ok mt-4">{{ ok }}</p>

    <section v-if="stats" class="mt-6 grid gap-4 sm:grid-cols-4">
      <div class="panel" style="background:#fff1cc"><p class="text-sm font-semibold">Pemesanan</p><p class="font-display text-2xl font-semibold">{{ stats.totalBookings }}</p></div>
      <div class="panel" style="background:#d9f5ee"><p class="text-sm font-bold">Peserta</p><p class="font-display text-2xl font-semibold">{{ stats.totalParticipants }}</p></div>
      <div class="panel" style="background:#ffe3dc"><p class="text-sm font-bold">Tiket terjual</p><p class="font-display text-2xl font-semibold">{{ stats.totalTicketsSold }}</p></div>
      <div class="panel" style="background:#ece3ff"><p class="text-sm font-bold">Pendapatan</p><p class="font-display text-2xl font-semibold">{{ rupiah(stats.totalRevenue) }}</p></div>
    </section>

    <section class="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <h2 class="text-xl font-bold">Jenis tiket</h2>
        <p v-if="!tickets.length" class="mt-3 text-sm text-ink/60">Belum ada tiket. Tambahkan jenis tiket pertama di formulir sebelah.</p>
        <ul class="mt-3 space-y-3">
          <li v-for="t in tickets" :key="t.id" class="panel flex items-center justify-between gap-3">
            <div>
              <p class="font-semibold">{{ t.name }} <span class="text-brand">{{ rupiah(t.price) }}</span></p>
              <p class="text-xs text-ink/60">{{ t.description }}</p>
              <p class="text-xs text-ink/50">Terjual {{ t.quota - t.availableQuantity }} dari {{ t.quota }} · sisa {{ t.availableQuantity }}</p>
            </div>
            <div class="flex gap-2">
              <button class="btn btn-ghost btn-sm" @click="edit(t)">Ubah</button>
              <button class="btn btn-danger btn-sm" @click="remove(t)">Hapus</button>
            </div>
          </li>
        </ul>
      </div>

      <form class="panel h-fit space-y-3" @submit.prevent="save">
        <h2 class="font-bold">{{ editingId ? 'Ubah tiket' : 'Tambah tiket' }}</h2>
        <div><label class="label" for="n">Nama tiket</label><input id="n" v-model="form.name" required class="input" /></div>
        <div><label class="label" for="ds">Deskripsi</label><input id="ds" v-model="form.description" class="input" /></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="label" for="p">Harga (Rp)</label><input id="p" v-model="form.price" type="number" min="0" required class="input" /></div>
          <div><label class="label" for="q">Kuota</label><input id="q" v-model="form.quota" type="number" min="1" required class="input" /></div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-primary">{{ editingId ? 'Simpan perubahan' : 'Tambah tiket' }}</button>
          <button v-if="editingId" type="button" class="btn btn-ghost" @click="reset">Batal</button>
        </div>
      </form>
    </section>

    <section class="mt-10">
      <h2 class="text-xl font-bold">Peserta</h2>
      <p v-if="!participants.length" class="mt-3 text-sm text-ink/60">Belum ada pemesanan untuk event ini.</p>
      <div v-else class="mt-3 overflow-x-auto rounded-xl border border-line bg-white">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-line bg-paper text-ink/60"><tr><th class="p-3">Kode</th><th class="p-3">Nama</th><th class="p-3">Tiket</th><th class="p-3">Total</th><th class="p-3">Status</th><th class="p-3">Waktu</th></tr></thead>
          <tbody>
            <tr v-for="b in participants" :key="b.id" class="border-b border-line last:border-0">
              <td class="p-3 font-mono text-xs">{{ b.bookingCode }}</td>
              <td class="p-3">{{ b.userName }}</td>
              <td class="p-3">{{ b.items.filter((i) => i.eventId === id).map((i) => `${i.quantity}× ${i.ticketTypeName}`).join(', ') }}</td>
              <td class="p-3">{{ rupiah(b.totalAmount) }}</td>
              <td class="p-3"><span class="badge" :class="statusColor(b.status)">{{ b.status }}</span></td>
              <td class="p-3 whitespace-nowrap">{{ fmtDateTime(b.bookedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </template>
  <p v-else-if="error" class="alert-error mt-4">{{ error }}</p>
</template>
