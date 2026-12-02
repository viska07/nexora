<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { errMsg } from '../api/http'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const fullName = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.register(fullName.value, email.value, password.value)
    router.push(route.query.redirect || '/')
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-md">
    <h1 class="text-3xl font-bold">Buat akun NEXORA</h1>
    <form class="panel mt-5 space-y-4" @submit.prevent="submit">
      <div><label class="label" for="name">Nama lengkap</label><input id="name" v-model="fullName" required maxlength="100" autocomplete="name" class="input" /></div>
      <div><label class="label" for="email">Email</label><input id="email" v-model="email" type="email" required maxlength="150" autocomplete="email" class="input" /></div>
      <div><label class="label" for="pw">Kata sandi</label><input id="pw" v-model="password" type="password" required minlength="8" autocomplete="new-password" class="input" /><p class="mt-1 text-xs text-ink/50">Minimal 8 karakter.</p></div>
      <p v-if="error" class="alert-error">{{ error }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">{{ loading ? 'Memproses…' : 'Daftar' }}</button>
    </form>
    <p class="mt-4 text-sm text-ink/70">Sudah punya akun? <RouterLink to="/login" class="font-semibold text-brand underline">Masuk</RouterLink></p>
  </div>
</template>
