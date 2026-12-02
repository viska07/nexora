import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
  { path: '/events/:id', name: 'event', component: () => import('../views/EventDetailView.vue') },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue'), meta: { guestOnly: true } },
  { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue'), meta: { guestOnly: true } },
  { path: '/my-bookings', name: 'my-bookings', component: () => import('../views/MyBookingsView.vue'), meta: { roles: ['ATTENDEE'] } },
  { path: '/organizer', name: 'organizer', component: () => import('../views/OrganizerView.vue'), meta: { roles: ['ORGANIZER'] } },
  { path: '/organizer/events/new', name: 'event-new', component: () => import('../views/EventFormView.vue'), meta: { roles: ['ORGANIZER'] } },
  { path: '/organizer/events/:id/edit', name: 'event-edit', component: () => import('../views/EventFormView.vue'), meta: { roles: ['ORGANIZER'] } },
  { path: '/organizer/events/:id', name: 'event-manage', component: () => import('../views/EventManageView.vue'), meta: { roles: ['ORGANIZER'] } },
  { path: '/admin', name: 'admin', component: () => import('../views/AdminView.vue'), meta: { roles: ['ADMIN'] } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.guestOnly && auth.isLoggedIn) return auth.home
  if (to.meta.roles) {
    if (!auth.isLoggedIn) return { name: 'login', query: { redirect: to.fullPath } }
    if (!to.meta.roles.includes(auth.role)) return '/'
  }
})

export default router
