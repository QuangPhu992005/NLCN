import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import ProfileView from '../views/ProfileView.vue'
import ScoresView from '../views/ScoresView.vue'
import InterestsView from '../views/InterestsView.vue'
import RecommendationsView from '../views/RecommendationsView.vue'
import MajorsView from '../views/MajorsView.vue'
import MajorDetailView from '../views/MajorDetailView.vue'
import AdminView from '../views/AdminView.vue'

const routes = [
  { path: '/', redirect: () => localStorage.getItem('token') ? '/dashboard' : '/login' },
  { path: '/login', component: LoginView, meta: { guest: true } },
  { path: '/register', component: RegisterView, meta: { guest: true } },
  { path: '/dashboard', component: DashboardView, meta: { requiresAuth: true, title: 'Chào bạn, cùng khám phá nhé' } },
  { path: '/profile', component: ProfileView, meta: { requiresAuth: true, title: 'Hồ sơ học sinh' } },
  { path: '/scores', component: ScoresView, meta: { requiresAuth: true, title: 'Kết quả học tập' } },
  { path: '/interests', component: InterestsView, meta: { requiresAuth: true, title: 'Sở thích & thế mạnh' } },
  { path: '/recommendations', component: RecommendationsView, meta: { requiresAuth: true, title: 'Những ngành có thể dành cho bạn' } },
  { path: '/majors', component: MajorsView, meta: { requiresAuth: true, title: 'Thư viện ngành học' } },
  { path: '/majors/:id', component: MajorDetailView, meta: { requiresAuth: true, title: 'Thông tin ngành học' } },
  { path: '/admin', component: AdminView, meta: { requiresAuth: true, adminOnly: true, title: 'Quản trị hệ thống' } },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })
router.beforeEach((to) => {
  const authenticated = Boolean(localStorage.getItem('token'))
  if (to.meta.requiresAuth && !authenticated) return '/login'
  if (to.meta.adminOnly) {
    let user = null
    try { user = JSON.parse(localStorage.getItem('user') || 'null') } catch { user = null }
    if (user?.role !== 'admin') return '/dashboard'
  }
  if (to.meta.guest && authenticated) return '/dashboard'
})
export default router
