import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', component: () => import('@/views/auth/Login.vue'), meta: { public: true } },
  { path: '/register', component: () => import('@/views/auth/RegisterTenant.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('@/views/layout/MainLayout.vue'),
    children: [
      { path: 'dashboard', component: () => import('@/views/Dashboard.vue') },
      { path: 'mission/my', component: () => import('@/views/mission/MyMissions.vue') },
      { path: 'mission/create', component: () => import('@/views/mission/CreateMission.vue') },
      { path: 'mission/:id', component: () => import('@/views/mission/MissionDetail.vue') },
      { path: 'todos', component: () => import('@/views/mission/MyTodos.vue') },
      { path: 'plans', component: () => import('@/views/payment/Plans.vue') },
      { path: 'payment/result/:orderNo', component: () => import('@/views/payment/PayResult.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _, next) => {
  const auth = useAuthStore()
  if (to.meta.public) return next()
  if (!auth.isLoggedIn) return next('/login')
  next()
})

export default router
