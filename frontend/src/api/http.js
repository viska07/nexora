import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('nx_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token kedaluwarsa / tidak valid → bersihkan sesi dan arahkan ke login
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('nx_token')) {
      localStorage.removeItem('nx_token')
      localStorage.removeItem('nx_user')
      window.location.assign('/login?expired=1')
    }
    return Promise.reject(err)
  },
)

// Ambil pesan error dari format respons backend ({message, errors})
export function errMsg(e) {
  const d = e.response?.data
  if (d?.errors) return Object.values(d.errors).join('. ')
  if (d?.message) return d.message
  if (e.response?.status === 403) return 'Anda tidak memiliki akses untuk aksi ini.'
  if (!e.response) return 'Tidak dapat terhubung ke server. Pastikan backend berjalan dan CORS sudah diaktifkan.'
  return e.message
}

export default http
