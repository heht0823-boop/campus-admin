import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

/**
 * 管理端路由表。
 *
 * 后台页面全部挂在 `/admin` 下，并通过路由守卫统一处理登录态和管理员权限。
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/auth/AdminLoginPage.vue'),
      meta: { title: '管理员登录', requiresAuth: false },
    },
    {
      path: '/admin',
      component: () => import('@/components/layout/AdminShell.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/admin/dashboard',
        },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/pages/admin/DashboardPage.vue'),
          meta: { title: '运行控制台', requiresAuth: true },
        },
        {
          path: 'users',
          name: 'users',
          component: () => import('@/pages/admin/UserManagementPage.vue'),
          meta: { title: '用户管理', requiresAuth: true },
        },
        {
          path: 'classes',
          name: 'classes',
          component: () => import('@/pages/admin/ClassManagementPage.vue'),
          meta: { title: '班级管理', requiresAuth: true },
        },
        {
          path: 'courses',
          name: 'courses',
          component: () => import('@/pages/admin/CourseManagementPage.vue'),
          meta: { title: '课程管理', requiresAuth: true },
        },
        {
          path: 'operations',
          name: 'operations',
          component: () => import('@/pages/admin/AcademicOperationsPage.vue'),
          meta: { title: '教务运营', requiresAuth: true },
        },
        {
          path: 'announcements',
          name: 'announcements',
          component: () => import('@/pages/admin/AnnouncementManagementPage.vue'),
          meta: { title: '公告管理', requiresAuth: true },
        },
        {
          path: 'reports',
          name: 'reports',
          component: () => import('@/pages/admin/StatisticsReportPage.vue'),
          meta: { title: '统计报表', requiresAuth: true },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login',
    },
  ],
})

// 所有受保护页面都先校验 token、用户资料和管理员角色，避免页面级重复判断。
router.beforeEach((to) => {
  const authStore = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (requiresAuth && !authStore.isAdmin) {
    authStore.signOut()
    return { name: 'login', query: { reason: 'forbidden' } }
  }

  if (to.name === 'login' && authStore.isAuthenticated && authStore.isAdmin) {
    const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : '/admin/dashboard'
    return redirect
  }

  return true
})

export default router
