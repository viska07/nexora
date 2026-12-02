<script setup>
import Navbar from './components/Navbar.vue'
</script>

<template>
  <Navbar />
  <main class="mx-auto max-w-7xl px-4 py-8">
    <RouterView />
  </main>
  <footer class="border-t border-line py-6 text-center text-sm text-ink/60">
    NEXORA – Event Discovery &amp; Ticketing Platform
  </footer>
</template>
