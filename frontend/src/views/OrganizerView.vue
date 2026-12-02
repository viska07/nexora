<script setup>
import { ref, onMounted } from 'vue'
import { eventApi } from '../api'
import { errMsg } from '../api/http'
import { useAuthStore } from '../stores/auth'
import { fmtShortDate, statusColor } from '../utils/format'

const auth = useAuthStore()
const events = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  try {
    events.value = (await eventApi.byOrganizer(auth.user.id)).data
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function publish(ev) {
  error.value = ''
  try { await eventApi.publish(ev.id); await load() } catch (e) { error.value = errMsg(e) }
}
async function remove(ev) {
  if (!confirm(`Hapus event "${ev.title}"?`)) return
  error.value = ''
  try { await eventApi.remove(ev.id); await load() } catch (e) { error.value = errMsg(e) }
}
</script>

<template>
  <div class="flex items-center justify-between gap-3">
    <h1 class="text-3xl font-bold">Event saya</h1>
    <RouterLink to="/organizer/events/new" class="btn btn-primary">Buat event</RouterLink>
  </div>
  <p v-if="error" class="alert-error mt-4">{{ error }}</p>
  <p v-if="loading" class="py-16 text-center text-ink/60">Memuat…</p>
  <div v-else-if="!events.length" class="py-16 text-center text-ink/60">Anda belum membuat event. Mulai dengan menekan “Buat event”.</div>

  <div v-else class="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
    <table class="w-full text-left text-sm">
      <thead class="border-b border-line bg-paper text-ink/60">
        <tr><th class="p-3">Event</th><th class="p-3">Tanggal</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr>
      </thead>
      <tbody>
        <tr v-for="e in events" :key="e.id" class="border-b border-line last:border-0">
          <td class="p-3"><p class="font-semibold">{{ e.title }}</p><p class="text-xs text-ink/50">{{ e.categoryName }} · {{ e.location }}</p></td>
          <td class="p-3 whitespace-nowrap">{{ fmtShortDate(e.eventDate) }}</td>
          <td class="p-3"><span class="badge" :class="statusColor(e.status)">{{ e.status }}</span></td>
          <td class="p-3">
            <div class="flex flex-wrap justify-end gap-2">
              <RouterLink :to="`/organizer/events/${e.id}`" class="btn btn-ghost btn-sm">Kelola tiket</RouterLink>
              <RouterLink :to="`/organizer/events/${e.id}/edit`" class="btn btn-ghost btn-sm">Ubah</RouterLink>
              <button v-if="e.status === 'DRAFT'" class="btn btn-primary btn-sm" @click="publish(e)">Publikasikan</button>
              <button class="btn btn-danger btn-sm" @click="remove(e)">Hapus</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
