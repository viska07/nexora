import http from './http'

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }),
  register: (fullName, email, password) => http.post('/auth/register', { fullName, email, password }),
}

export const eventApi = {
  published: () => http.get('/events/status/PUBLISHED'),
  byId: (id) => http.get(`/events/${id}`),
  byOrganizer: (orgId) => http.get(`/events/organizer/${orgId}`),
  all: () => http.get('/events'),
  create: (body) => http.post('/events', body),
  update: (id, body) => http.put(`/events/${id}`, body),
  publish: (id) => http.patch(`/events/${id}/publish`),
  remove: (id) => http.delete(`/events/${id}`),
}

export const ticketApi = {
  byEvent: (eventId) => http.get(`/ticket-types/event/${eventId}`),
  create: (body) => http.post('/ticket-types', body),
  update: (id, body) => http.put(`/ticket-types/${id}`, body),
  remove: (id) => http.delete(`/ticket-types/${id}`),
}

export const bookingApi = {
  // body: { [ticketTypeId]: quantity }
  create: (items) => http.post('/bookings', items),
  mine: () => http.get('/bookings/my'),
  byEvent: (eventId) => http.get(`/bookings/event/${eventId}`),
  stats: (eventId) => http.get(`/bookings/event/${eventId}/statistics`),
}

export const adminApi = {
  events: () => http.get('/admin/events'),
  setEventStatus: (id, status) => http.patch(`/admin/events/${id}/status`, { status }),
  removeEvent: (id) => http.delete(`/admin/events/${id}`),
  users: () => http.get('/admin/users'),
  updateUser: (id, body) => http.put(`/admin/users/${id}`, body),
  removeUser: (id) => http.delete(`/admin/users/${id}`),
  roles: () => http.get('/admin/roles'),
  categories: () => http.get('/admin/categories'),
  createCategory: (name) => http.post('/admin/categories', { name }),
  updateCategory: (id, name) => http.put(`/admin/categories/${id}`, { name }),
  removeCategory: (id) => http.delete(`/admin/categories/${id}`),
}

// Kategori publik: pakai /api/categories bila sudah ditambahkan di backend (lihat BACKEND_PATCH.md),
// jika belum ada, turunkan dari daftar event.
export async function getCategories() {
  try {
    return (await http.get('/categories')).data
  } catch {
    const { data } = await http.get('/events')
    const map = new Map(data.map((e) => [e.categoryId, e.categoryName]))
    return [...map].map(([id, name]) => ({ id, name }))
  }
}
