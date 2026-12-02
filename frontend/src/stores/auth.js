import { defineStore } from 'pinia'
import { authApi } from '../api'

const read = () => { try { return JSON.parse(localStorage.getItem('nx_user')) } catch { return null } }

export const useAuthStore = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('nx_token'), user: read() }),
  getters: {
    isLoggedIn: (s) => !!s.token && !!s.user,
    role: (s) => s.user?.role,
    home() { return { ADMIN: '/admin', ORGANIZER: '/organizer' }[this.role] || '/' },
  },
  actions: {
    async login(email, password) {
      const { data } = await authApi.login(email, password)
      this.token = data.token
      this.user = data.user
      localStorage.setItem('nx_token', data.token)
      localStorage.setItem('nx_user', JSON.stringify(data.user))
    },
    async register(fullName, email, password) {
      await authApi.register(fullName, email, password)
      await this.login(email, password)
    },
    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('nx_token')
      localStorage.removeItem('nx_user')
    },
  },
})
