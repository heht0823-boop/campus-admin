<template>
  <div class="admin-shell page-shell">
    <aside class="admin-shell__sidebar">
      <div class="brand-panel">
        <div class="brand-panel__mark"><img src="@/assets/logo/logo.png" alt="logo" /></div>
        <div>
          <strong>校园一站式服务</strong>
          <span>校园一站式服务管理平台</span>
        </div>
      </div>

      <nav class="admin-shell__nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="admin-shell__nav-link"
          :class="{ 'is-active': route.path === item.to }"
        >
          <span class="admin-shell__nav-icon admin-icon" aria-hidden="true">
            <img :src="item.icon" alt="" />
          </span>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="admin-shell__footer surface-card">
        <p>{{ user?.name ?? '管理员' }}</p>
        <span>{{ user?.studentId ?? 'Campus Admin' }}</span>
        <button class="admin-button admin-button--secondary" type="button" @click="logout">
          退出登录
        </button>
      </div>
    </aside>

    <div class="admin-shell__main">
      <header class="admin-shell__header">
        <div>
          <p class="admin-shell__eyebrow">University One-Stop</p>
          <h1>{{ pageTitle }}</h1>
        </div>
        <div class="admin-shell__header-actions">
          <span>{{ user?.college || '校园一站式服务' }}</span>
        </div>
      </header>

      <main class="admin-shell__content">
        <RouterView />
      </main>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import dashboardIcon from '@/assets/icons/控制台.png'
import usersIcon from '@/assets/icons/用户.png'
import classesIcon from '@/assets/icons/班级.png'
import coursesIcon from '@/assets/icons/课程.png'
import operationsIcon from '@/assets/icons/成绩.png'
import announcementsIcon from '@/assets/icons/公告.png'
import reportsIcon from '@/assets/icons/统计.png'
import exitIcon from '@/assets/icons/退出.png'

// 后台主框架：负责侧边导航、顶部标题和登录用户信息展示。
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const uiStore = useUiStore()
const { user } = storeToRefs(authStore)

// 导航项与路由保持一一对应，图标在这里集中维护。
const navItems = [
  { label: '运行控制台', to: '/admin/dashboard', icon: dashboardIcon },
  { label: '用户管理', to: '/admin/users', icon: usersIcon },
  { label: '班级管理', to: '/admin/classes', icon: classesIcon },
  { label: '课程管理', to: '/admin/courses', icon: coursesIcon },
  { label: '教务运营', to: '/admin/operations', icon: operationsIcon },
  { label: '公告管理', to: '/admin/announcements', icon: announcementsIcon },
  { label: '统计报表', to: '/admin/reports', icon: reportsIcon },
]

const pageTitle = computed(() => (route.meta.title as string) ?? 'Campus Admin Portal')

/** 退出前先弹出确认，避免误触导致当前操作中断。 */
async function logout() {
  const ok = await uiStore.confirm({
    title: '确认退出登录？',
    message: '退出后需要重新输入管理员账号和密码才能进入后台。',
    confirmText: '退出登录',
    tone: 'danger',
    icon: exitIcon,
  })

  if (!ok) {
    return
  }

  authStore.signOut()
  router.replace('/login')
}
</script>

<style scoped lang="scss">
.admin-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  min-height: 100vh;
}

.admin-shell__sidebar {
  background: linear-gradient(180deg, #274684 0%, #1f3b70 100%);
  color: #fff;
  padding: 24px 20px;
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 28px;
}

.brand-panel {
  display: flex;
  align-items: center;
  gap: 16px;

  &__mark {
    width: 56px;
    height: 56px;
    border-radius: var(--radius-lg);
    display: grid;
    place-items: center;
    font-weight: 800;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.16);
  }

  strong,
  span {
    display: block;
  }

  span {
    margin-top: 4px;
    color: rgba(255, 255, 255, 0.7);
  }
}

.admin-shell__nav {
  display: grid;
  gap: 8px;
  align-content: start;
}

.admin-shell__nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--radius-lg);
  color: rgba(255, 255, 255, 0.76);
  background: transparent;
  transition:
    background var(--transition-base),
    color var(--transition-base),
    transform var(--transition-base);

  &.is-active {
    color: #fff;
    background: rgba(255, 255, 255, 0.12);
  }

  &.is-active::before {
    content: '';
    position: absolute;
    inset: 12px auto 12px 0;
    width: 3px;
    border-radius: var(--radius-full);
    background: #9fc2ff;
  }

  &:hover {
    transform: translateX(2px);
    background: rgba(255, 255, 255, 0.08);
  }
}

.admin-shell__nav-icon {
  width: 22px;
  height: 22px;
  background: rgba(255, 255, 255, 0.1);
}

.admin-shell__footer {
  padding: 18px;
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
  color: #fff;
  display: grid;
  gap: 10px;

  p,
  span {
    margin: 0;
  }

  span {
    color: rgba(255, 255, 255, 0.68);
  }
}

.admin-shell__main {
  display: grid;
  grid-template-rows: auto 1fr;
}

.admin-shell__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 32px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-surface-container-highest);

  h1,
  p,
  span {
    margin: 0;
  }
}

.admin-shell__eyebrow {
  color: var(--color-on-surface-variant);
  font-size: 12px;
  letter-spacing: var(--letter-spacing-label);
  text-transform: uppercase;
}

.admin-shell__content {
  padding: var(--margin);
}

.admin-shell__header-actions {
  color: var(--color-on-surface-variant);
}

@media (max-width: 1024px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }

  .admin-shell__sidebar {
    grid-template-rows: auto;
  }

  .admin-shell__footer {
    display: none;
  }
}
</style>
