<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { errMsg } from '../api/http'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    router.push(route.query.redirect || auth.home)
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-md">
    <h1 class="text-3xl font-bold">Masuk ke NEXORA</h1>
    <p v-if="route.query.expired" class="alert-error mt-4">Sesi Anda berakhir. Silakan masuk lagi.</p>
    <form class="panel mt-5 space-y-4" @submit.prevent="submit">
      <div><label class="label" for="email">Email</label><input id="email" v-model="email" type="email" required autocomplete="email" class="input" /></div>
      <div><label class="label" for="pw">Kata sandi</label><input id="pw" v-model="password" type="password" required autocomplete="current-password" class="input" /></div>
      <p v-if="error" class="alert-error">{{ error }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">{{ loading ? 'Memproses…' : 'Masuk' }}</button>
    </form>
    <p class="mt-4 text-sm text-ink/70">Belum punya akun? <RouterLink to="/register" class="font-semibold text-brand underline">Daftar</RouterLink></p>
  </div>
</template>
