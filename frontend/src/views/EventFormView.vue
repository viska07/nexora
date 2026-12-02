<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { eventApi, getCategories } from '../api'
import { errMsg } from '../api/http'
import { fmtTime } from '../utils/format'

const route = useRoute()
const router = useRouter()
const id = route.params.id
const isEdit = computed(() => !!id)

const categories = ref([])
const form = reactive({ title: '', description: '', categoryId: '', location: '', eventDate: '', startTime: '', endTime: '', image: '' })
const error = ref('')
const loading = ref(false)

onMounted(async () => {
  try {
    categories.value = await getCategories()
    if (isEdit.value) {
      const e = (await eventApi.byId(id)).data
      Object.assign(form, {
        title: e.title, description: e.description, categoryId: e.categoryId, location: e.location,
        eventDate: e.eventDate, startTime: fmtTime(e.startTime), endTime: fmtTime(e.endTime), image: e.image || '',
      })
    }
  } catch (e) {
    error.value = errMsg(e)
  }
})

async function submit() {
  error.value = ''
  loading.value = true
  const body = { ...form, categoryId: Number(form.categoryId), image: form.image || null }
  try {
    if (isEdit.value) await eventApi.update(id, body)
    else await eventApi.create(body)
    router.push('/organizer')
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <h1 class="text-3xl font-bold">{{ isEdit ? 'Ubah event' : 'Buat event baru' }}</h1>
    <p v-if="!isEdit" class="mt-1 text-sm text-ink/60">Event baru tersimpan sebagai draft. Publikasikan setelah tiket siap dijual.</p>
    <form class="panel mt-5 space-y-4" @submit.prevent="submit">
      <div><label class="label" for="t">Nama event</label><input id="t" v-model="form.title" required class="input" /></div>
      <div><label class="label" for="d">Deskripsi</label><textarea id="d" v-model="form.description" required rows="5" class="input"></textarea></div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="label" for="c">Kategori</label>
          <select id="c" v-model="form.categoryId" required class="input">
            <option value="" disabled>Pilih kategori</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div><label class="label" for="l">Lokasi</label><input id="l" v-model="form.location" required class="input" /></div>
      </div>
      <div class="grid gap-4 sm:grid-cols-3">
        <div><label class="label" for="dt">Tanggal</label><input id="dt" v-model="form.eventDate" type="date" required class="input" /></div>
        <div><label class="label" for="s">Mulai</label><input id="s" v-model="form.startTime" type="time" required class="input" /></div>
        <div><label class="label" for="e">Selesai</label><input id="e" v-model="form.endTime" type="time" required class="input" /></div>
      </div>
      <div><label class="label" for="i">URL gambar (opsional)</label><input id="i" v-model="form.image" type="url" maxlength="500" placeholder="https://…" class="input" /></div>
      <p v-if="error" class="alert-error">{{ error }}</p>
      <div class="flex gap-2">
        <button class="btn btn-primary" :disabled="loading">{{ loading ? 'Menyimpan…' : 'Simpan event' }}</button>
        <RouterLink to="/organizer" class="btn btn-ghost">Batal</RouterLink>
      </div>
    </form>
  </div>
</template>
