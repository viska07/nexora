<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
function logout() { auth.logout(); router.push('/') }
</script>

<template>
  <header class="sticky top-0 z-20 px-4 py-3">
    <nav class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 rounded-full border border-line bg-white/90 py-2 pl-4 pr-2.5 backdrop-blur" style="box-shadow: 0 12px 30px -18px rgba(47, 107, 255, .45)">
      <RouterLink to="/" class="flex items-center gap-2 font-display text-xl font-bold">
        <span class="grid h-9 w-9 -rotate-6 place-items-center rounded-xl bg-gradient-to-br from-sky to-brand text-white">✦</span>NEXORA
      </RouterLink>
      <div class="flex flex-wrap items-center gap-1 text-sm">
        <RouterLink to="/" class="rounded-full px-3.5 py-1.5 font-semibold hover:bg-brand/10">Jelajahi</RouterLink>
        <template v-if="auth.isLoggedIn">
          <RouterLink v-if="auth.role === 'ATTENDEE'" to="/my-bookings" class="rounded-full px-3.5 py-1.5 font-semibold hover:bg-brand/10">Tiket saya</RouterLink>
          <RouterLink v-if="auth.role === 'ORGANIZER'" to="/organizer" class="rounded-full px-3.5 py-1.5 font-semibold hover:bg-brand/10">Event saya</RouterLink>
          <RouterLink v-if="auth.role === 'ADMIN'" to="/admin" class="rounded-full px-3.5 py-1.5 font-semibold hover:bg-brand/10">Admin</RouterLink>
          <span class="hidden px-2 text-ink/60 sm:inline">Hai, {{ auth.user.fullName.split(' ')[0] }}</span>
          <button class="btn btn-sm" @click="logout">Keluar</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-sm">Masuk</RouterLink>
          <RouterLink to="/register" class="btn btn-sm btn-primary">Daftar gratis</RouterLink>
        </template>
      </div>
    </nav>
  </header>
</template>
