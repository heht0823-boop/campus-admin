<template>
  <div class="admin-shell page-shell">
    <aside class="admin-shell__sidebar">
      <div class="brand-panel">
        <div class="brand-panel__mark"><img :src="logoMark" alt="校园一站式服务" /></div>
        <div class="brand-panel__text">
          <strong>校园一站式服务</strong>
          <span>运营管理平台</span>
        </div>
      </div>

      <div class="admin-shell__nav-label">工作台</div>
      <nav class="admin-shell__nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="admin-shell__nav-link"
          :class="{ 'is-active': route.path === item.to }"
        >
          <span class="admin-shell__nav-icon" aria-hidden="true">
            <img :src="item.icon" alt="" />
          </span>
          <span>{{ item.label }}</span>
          <span class="admin-shell__nav-dot" aria-hidden="true"></span>
        </RouterLink>
      </nav>

      <div class="admin-shell__footer">
        <div class="admin-shell__profile">
          <div class="admin-shell__avatar">{{ avatarText }}</div>
          <div class="admin-shell__profile-text">
            <p>{{ user?.name ?? '管理员' }}</p>
            <span>{{ user?.studentId ?? 'Campus Admin' }}</span>
          </div>
          <button class="admin-shell__logout" type="button" title="退出登录" @click="logout">
            <img :src="exitIcon" alt="" />
          </button>
        </div>
        <div class="admin-shell__system">
          <span class="admin-shell__status-dot"></span>
          <span>服务运行正常</span>
        </div>
      </div>
    </aside>

    <div class="admin-shell__main">
      <header class="admin-shell__header">
        <div class="admin-shell__heading">
          <p class="admin-shell__eyebrow">Campus Operations</p>
          <h1>{{ pageTitle }}</h1>
        </div>
        <div class="admin-shell__header-actions">
          <div class="admin-shell__date">
            <span>{{ dateText }}</span>
            <small>运营工作台</small>
          </div>
          <div class="admin-shell__header-user">
            <div class="admin-shell__header-avatar">{{ avatarText }}</div>
            <div>
              <strong>{{ user?.name ?? '管理员' }}</strong>
              <span>{{ roleLabel }}</span>
            </div>
          </div>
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
import logoMark from '@/assets/logo/campus-mark.svg'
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

const pageTitle = computed(() => (route.meta.title as string) ?? '运营工作台')
const dateText = computed(() =>
  new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date()),
)
const avatarText = computed(() => String(user.value?.name ?? '管').trim().slice(0, 1) || '管')
const roleLabel = computed(() => '超级管理员')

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
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
  padding: 24px 16px 18px;
  background: var(--gradient-sidebar);
  color: #fff;
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: 18px;
  box-shadow: 18px 0 46px rgba(10, 22, 48, 0.12);
}

.brand-panel {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 6px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);

  &__mark {
    width: 44px;
    height: 44px;
    border-radius: 13px;
    display: grid;
    place-items: center;
    overflow: hidden;
    box-shadow: 0 8px 20px rgba(47, 107, 255, 0.34);
  }

  &__mark img {
    width: 100%;
    height: 100%;
  }

  &__text {
    min-width: 0;
  }

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 15px;
    font-weight: 650;
    letter-spacing: 0.2px;
  }

  span {
    margin-top: 4px;
    color: rgba(255, 255, 255, 0.56);
    font-size: 12px;
  }
}

.admin-shell__nav-label {
  padding: 0 10px;
  color: rgba(255, 255, 255, 0.42);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 2px;
}

.admin-shell__nav {
  display: grid;
  gap: 6px;
  align-content: start;
  overflow-y: auto;
  padding: 2px;
}

.admin-shell__nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 44px;
  padding: 9px 12px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.66);
  font-size: 14px;
  background: transparent;
  transition:
    background var(--transition-base),
    color var(--transition-base),
    transform var(--transition-base);

  &.is-active {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
  }

  &.is-active .admin-shell__nav-icon {
    background: rgba(47, 107, 255, 0.34);
  }

  &.is-active .admin-shell__nav-dot {
    opacity: 1;
  }

  &:hover {
    color: #fff;
    transform: translateX(2px);
    background: rgba(255, 255, 255, 0.065);
  }
}

.admin-shell__nav-icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.075);
  transition: background var(--transition-base);
}

.admin-shell__nav-icon img {
  width: 16px;
  height: 16px;
  object-fit: contain;
  filter: brightness(0) invert(1);
  opacity: 0.86;
}

.admin-shell__nav-dot {
  width: 6px;
  height: 6px;
  margin-left: auto;
  border-radius: 50%;
  background: #8fb0ff;
  opacity: 0;
  transition: opacity var(--transition-base);
}

.admin-shell__footer {
  display: grid;
  gap: 12px;
  padding: 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.admin-shell__profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-shell__avatar,
.admin-shell__header-avatar {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: var(--gradient-brand);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 6px 14px rgba(47, 107, 255, 0.28);
}

.admin-shell__profile-text {
  min-width: 0;
  flex: 1;
}

.admin-shell__profile-text p,
.admin-shell__profile-text span {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-shell__profile-text p {
  color: #fff;
  font-size: 13px;
  font-weight: 600;
}

.admin-shell__profile-text span {
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
}

.admin-shell__logout {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.08);
  transition: background var(--transition-base);
}

.admin-shell__logout:hover {
  background: rgba(239, 68, 68, 0.3);
}

.admin-shell__logout img {
  width: 14px;
  height: 14px;
  filter: brightness(0) invert(1);
  opacity: 0.8;
}

.admin-shell__system {
  display: flex;
  align-items: center;
  gap: 7px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.46);
  font-size: 11px;
}

.admin-shell__status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 0 4px rgba(74, 222, 128, 0.12);
}

.admin-shell__main {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
}

.admin-shell__header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 18px var(--margin);
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(216, 224, 236, 0.8);
}

.admin-shell__heading h1,
.admin-shell__heading p {
  margin: 0;
}

.admin-shell__eyebrow {
  color: var(--color-primary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.admin-shell__heading h1 {
  margin-top: 3px;
  font: var(--font-h1);
  letter-spacing: -0.4px;
}

.admin-shell__header-actions {
  display: flex;
  align-items: center;
  gap: 22px;
}

.admin-shell__date {
  text-align: right;
}

.admin-shell__date span,
.admin-shell__date small {
  display: block;
}

.admin-shell__date span {
  color: var(--color-on-surface);
  font-size: 13px;
  font-weight: 600;
}

.admin-shell__date small {
  margin-top: 2px;
  color: var(--color-on-surface-variant);
  font-size: 11px;
}

.admin-shell__header-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 20px;
  border-left: 1px solid var(--color-outline-variant);
}

.admin-shell__header-avatar {
  width: 38px;
  height: 38px;
}

.admin-shell__header-user strong,
.admin-shell__header-user span {
  display: block;
}

.admin-shell__header-user strong {
  font-size: 13px;
  color: var(--color-on-surface);
}

.admin-shell__header-user span {
  margin-top: 1px;
  color: var(--color-on-surface-variant);
  font-size: 11px;
}

.admin-shell__content {
  width: 100%;
  max-width: calc(var(--container-max) + var(--margin) * 2);
  margin: 0 auto;
  padding: var(--margin);
}

@media (max-width: 1024px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }

  .admin-shell__sidebar {
    position: static;
    height: auto;
    grid-template-rows: auto auto auto auto;
  }

  .admin-shell__nav {
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  }

  .admin-shell__footer {
    grid-template-columns: 1fr;
  }

  .admin-shell__header {
    position: static;
  }

  .admin-shell__header-actions {
    display: none;
  }
}

@media (max-width: 680px) {
  .admin-shell__header,
  .admin-shell__content {
    padding: 18px;
  }
}
</style>
