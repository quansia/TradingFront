import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true, requiresBusinessProfile: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  authStore.init()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/')
    return
  }

  if (to.path === '/dashboard' && authStore.isAuthenticated && !authStore.isBusinessProfileComplete()) {
    next('/profile')
    return
  }

  if (to.path === '/' && authStore.isAuthenticated) {
    if (authStore.isBusinessProfileComplete()) {
      next('/dashboard')
    } else {
      next('/profile')
    }
    return
  }

  next()
})

export default router