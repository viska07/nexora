<script setup>
import { ref, onMounted } from 'vue'
import { adminApi } from '../api'
import { errMsg } from '../api/http'
import { fmtShortDate, statusColor } from '../utils/format'

const tab = ref('events')
const events = ref([])
const users = ref([])
const roles = ref([])
const categories = ref([])
const newCategory = ref('')
const editCat = ref(null)
const error = ref('')

async function run(fn) {
  error.value = ''
  try { await fn() } catch (e) { error.value = errMsg(e) }
}

const load = () => run(async () => {
  const [e, u, r, c] = await Promise.all([adminApi.events(), adminApi.users(), adminApi.roles(), adminApi.categories()])
  events.value = e.data; users.value = u.data; roles.value = r.data; categories.value = c.data
})
onMounted(load)

const toggleStatus = (ev) => run(async () => {
  await adminApi.setEventStatus(ev.id, ev.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'); await load()
})
const removeEvent = (ev) => confirm(`Hapus event "${ev.title}"?`) && run(async () => { await adminApi.removeEvent(ev.id); await load() })

const changeRole = (u, roleId) => run(async () => {
  await adminApi.updateUser(u.id, { fullName: u.fullName, email: u.email, roleId: Number(roleId) }); await load()
})
const removeUser = (u) => confirm(`Hapus pengguna ${u.email}?`) && run(async () => { await adminApi.removeUser(u.id); await load() })

const addCategory = () => run(async () => { await adminApi.createCategory(newCategory.value); newCategory.value = ''; await load() })
const saveCategory = () => run(async () => { await adminApi.updateCategory(editCat.value.id, editCat.value.name); editCat.value = null; await load() })
const removeCategory = (c) => confirm(`Hapus kategori "${c.name}"?`) && run(async () => { await adminApi.removeCategory(c.id); await load() })
</script>

<template>
  <h1 class="text-3xl font-bold">Panel admin</h1>
  <div class="mt-4 flex gap-2" role="tablist">
    <button v-for="t in [['events', 'Event'], ['users', 'Pengguna'], ['categories', 'Kategori']]" :key="t[0]" role="tab" class="btn btn-sm" :class="tab === t[0] ? 'btn-primary' : 'btn-ghost'" @click="tab = t[0]">{{ t[1] }}</button>
  </div>
  <p v-if="error" class="alert-error mt-4">{{ error }}</p>

  <div v-if="tab === 'events'" class="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
    <table class="w-full text-left text-sm">
      <thead class="border-b border-line bg-paper text-ink/60"><tr><th class="p-3">Event</th><th class="p-3">Penyelenggara</th><th class="p-3">Tanggal</th><th class="p-3">Status</th><th class="p-3 text-right">Aksi</th></tr></thead>
      <tbody>
        <tr v-for="e in events" :key="e.id" class="border-b border-line last:border-0">
          <td class="p-3 font-semibold">{{ e.title }}</td>
          <td class="p-3">{{ e.organizerName }}</td>
          <td class="p-3 whitespace-nowrap">{{ fmtShortDate(e.eventDate) }}</td>
          <td class="p-3"><span class="badge" :class="statusColor(e.status)">{{ e.status }}</span></td>
          <td class="p-3"><div class="flex justify-end gap-2">
            <button class="btn btn-ghost btn-sm" @click="toggleStatus(e)">{{ e.status === 'PUBLISHED' ? 'Jadikan draft' : 'Publikasikan' }}</button>
            <button class="btn btn-danger btn-sm" @click="removeEvent(e)">Hapus</button>
          </div></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div v-else-if="tab === 'users'" class="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
    <table class="w-full text-left text-sm">
      <thead class="border-b border-line bg-paper text-ink/60"><tr><th class="p-3">Nama</th><th class="p-3">Email</th><th class="p-3">Peran</th><th class="p-3 text-right">Aksi</th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u.id" class="border-b border-line last:border-0">
          <td class="p-3 font-semibold">{{ u.fullName }}</td>
          <td class="p-3">{{ u.email }}</td>
          <td class="p-3">
            <select :value="u.roleId" class="input !w-auto !py-1" :aria-label="`Peran ${u.email}`" @change="changeRole(u, $event.target.value)">
              <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.name }}</option>
            </select>
          </td>
          <td class="p-3 text-right"><button class="btn btn-danger btn-sm" @click="removeUser(u)">Hapus</button></td>
        </tr>
      </tbody>
    </table>
  </div>

  <div v-else class="mt-5 max-w-xl">
    <form class="flex gap-2" @submit.prevent="addCategory">
      <input v-model="newCategory" required placeholder="Nama kategori baru" class="input" aria-label="Nama kategori baru" />
      <button class="btn btn-primary">Tambah</button>
    </form>
    <ul class="mt-4 space-y-2">
      <li v-for="c in categories" :key="c.id" class="panel flex items-center justify-between gap-2 !py-3">
        <form v-if="editCat?.id === c.id" class="flex flex-1 gap-2" @submit.prevent="saveCategory">
          <input v-model="editCat.name" required class="input" :aria-label="`Ubah ${c.name}`" />
          <button class="btn btn-primary btn-sm">Simpan</button>
          <button type="button" class="btn btn-ghost btn-sm" @click="editCat = null">Batal</button>
        </form>
        <template v-else>
          <span class="font-semibold">{{ c.name }}</span>
          <div class="flex gap-2">
            <button class="btn btn-ghost btn-sm" @click="editCat = { ...c }">Ubah</button>
            <button class="btn btn-danger btn-sm" @click="removeCategory(c)">Hapus</button>
          </div>
        </template>
      </li>
    </ul>
  </div>
</template>
