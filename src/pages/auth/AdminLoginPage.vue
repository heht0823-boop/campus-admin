<template>
  <div class="login-page">
    <div class="login-page__glow login-page__glow--one"></div>
    <div class="login-page__glow login-page__glow--two"></div>

    <section class="login-page__panel">
      <aside class="login-page__intro">
        <div class="login-page__brand">
          <span class="login-page__mark"><img :src="logoMark" alt="" /></span>
          <span>校园一站式服务</span>
        </div>

        <div class="login-page__intro-copy">
          <p class="login-page__eyebrow">CAMPUS OPERATIONS</p>
          <h1>让校园运营<br />更简单，更清晰</h1>
          <p class="login-page__desc">
            用户、班级、课程、教务与公告集中管理，实时掌握校园服务运行状态。
          </p>
        </div>

        <ul class="login-page__features">
          <li><span class="login-page__check">✓</span>管理员专属访问</li>
          <li><span class="login-page__check">✓</span>关键数据实时同步</li>
          <li><span class="login-page__check">✓</span>操作记录完整可追溯</li>
        </ul>

        <p class="login-page__copyright">Campus One-Stop · Operations</p>
      </aside>

      <div class="login-page__form">
        <div class="login-page__form-head">
          <span class="login-page__form-badge">运营管理台</span>
          <h2>管理员登录</h2>
          <p>使用管理员账号和密码进入工作台</p>
        </div>

        <form class="login-page__fields" @submit.prevent="handleSubmit">
          <div class="field">
            <label for="studentId">学号 / 工号</label>
            <div class="login-page__control">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <circle cx="9" cy="12" r="2.2" />
                <path d="M13 11h5M13 14h4" />
              </svg>
              <input
                id="studentId"
                v-model="form.studentId"
                class="admin-input"
                type="text"
                autocomplete="username"
                placeholder="请输入学号或工号"
              />
            </div>
            <p v-if="fieldError('studentId')" class="field__error">{{ fieldError('studentId') }}</p>
          </div>

          <div class="field">
            <label for="password">密码</label>
            <div class="login-page__control">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
              <input
                id="password"
                v-model="form.password"
                class="admin-input"
                :type="passwordVisible ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="请输入登录密码"
              />
              <button
                class="login-page__eye"
                type="button"
                :aria-label="passwordVisible ? '隐藏密码' : '显示密码'"
                @click="passwordVisible = !passwordVisible"
              >
                <svg v-if="passwordVisible" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A11 11 0 0 1 21 12s-3.5 6-9 6a11 11 0 0 1-4.1-.8M6.2 6.2C4.4 7.6 3 12 3 12s3.5 6 9 6" />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              </button>
            </div>
            <p v-if="fieldError('password')" class="field__error">{{ fieldError('password') }}</p>
          </div>

          <button
            class="admin-button admin-button--primary login-page__submit"
            type="submit"
            :disabled="authStore.isLoading || isSubmitting"
          >
            <span v-if="authStore.isLoading || isSubmitting" class="login-page__spinner"></span>
            {{ authStore.isLoading || isSubmitting ? '正在登录' : '进入管理台' }}
          </button>
        </form>

        <p class="login-page__security">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.4-3 8-7 10-4-2-7-5.6-7-10V6z" /><path d="m9 12 2 2 4-4" /></svg>
          仅限授权管理员访问，登录行为将被记录
        </p>
      </div>
    </section>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminForm } from '@/composables/useAdminForm'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { accountId, required } from '@/utils/validators'
import logoMark from '@/assets/logo/campus-mark.svg'

// 管理端登录页：只允许管理员角色通过路由守卫进入后台。
const authStore = useAuthStore()
const uiStore = useUiStore()
const route = useRoute()
const router = useRouter()
const passwordVisible = ref(false)

// 登录表单与校验规则集中定义，提交逻辑交给 useAdminForm 控制防重复提交。
const form = reactive({
  studentId: '',
  password: '',
})

const {
  fieldError,
  isSubmitting,
  submit: handleSubmit,
} = useAdminForm(form, {
  rules: {
    studentId: [required('学号或工号'), accountId()],
    password: [required('密码')],
  },
  onSubmit: submitLogin,
})

/** 调用登录接口，并按 redirect 参数跳转到原目标页面。 */
async function submitLogin() {
  try {
    await authStore.signIn({ studentId: form.studentId.trim(), password: form.password })
    uiStore.push('登录成功，欢迎进入管理端', 'success')

    const redirect =
      typeof route.query.redirect === 'string' ? route.query.redirect : '/admin/dashboard'
    router.replace(redirect)
  } catch (error) {
    uiStore.push(error instanceof Error ? error.message : '登录失败，请检查账号信息', 'error')
  }
}

onMounted(() => {
  if (route.query.reason === 'forbidden') {
    uiStore.push('只有管理员账号可以访问后台管理系统', 'error')
    router.replace('/login')
  }
})
</script>
<style scoped lang="scss">
.login-page {
  position: relative;
  min-height: 100vh;
  padding: 32px;
  display: grid;
  place-items: center;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 12%, rgba(47, 107, 255, 0.2), transparent 34%),
    radial-gradient(circle at 84% 88%, rgba(124, 108, 245, 0.16), transparent 34%),
    linear-gradient(145deg, #0b1428 0%, #101c38 46%, #0c1730 100%);
}

.login-page__glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(2px);
}

.login-page__glow--one {
  top: -180px;
  right: -120px;
  width: 520px;
  height: 520px;
  background: radial-gradient(circle, rgba(47, 107, 255, 0.28), transparent 68%);
}

.login-page__glow--two {
  bottom: -240px;
  left: -180px;
  width: 640px;
  height: 640px;
  background: radial-gradient(circle, rgba(124, 108, 245, 0.2), transparent 70%);
}

.login-page__panel {
  position: relative;
  z-index: 1;
  width: min(1060px, 100%);
  min-height: 640px;
  display: grid;
  grid-template-columns: 1.06fr 0.94fr;
  overflow: hidden;
  border-radius: 30px;
  background: #fff;
  box-shadow: 0 40px 120px rgba(3, 10, 26, 0.45);
}

.login-page__intro {
  position: relative;
  padding: 48px 52px;
  color: #fff;
  display: grid;
  align-content: space-between;
  gap: 36px;
  overflow: hidden;
  background:
    radial-gradient(circle at 88% 8%, rgba(255, 255, 255, 0.14), transparent 32%),
    linear-gradient(150deg, #2f6bff 0%, #3057d8 46%, #1b2f6d 100%);
}

.login-page__intro::after {
  content: '';
  position: absolute;
  right: -110px;
  bottom: -150px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 40px rgba(255, 255, 255, 0.045), 0 0 0 90px rgba(255, 255, 255, 0.025);
}

.login-page__brand {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 11px;
  width: fit-content;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.login-page__mark {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  overflow: hidden;
  box-shadow: 0 8px 18px rgba(7, 20, 60, 0.28);
}

.login-page__mark img {
  width: 100%;
  height: 100%;
}

.login-page__intro-copy {
  position: relative;
  z-index: 1;
}

.login-page__eyebrow {
  margin: 0;
  color: rgba(255, 255, 255, 0.58);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
}

.login-page__intro h1 {
  margin: 16px 0 0;
  color: #fff;
  font-size: clamp(34px, 4vw, 46px);
  font-weight: 750;
  line-height: 1.18;
  letter-spacing: -1px;
}

.login-page__desc {
  max-width: 380px;
  margin: 20px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  line-height: 1.8;
}

.login-page__features {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: rgba(255, 255, 255, 0.82);
  font-size: 13px;
}

.login-page__features li {
  display: flex;
  align-items: center;
  gap: 10px;
}

.login-page__check {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.login-page__copyright {
  position: relative;
  z-index: 1;
  margin: 0;
  color: rgba(255, 255, 255, 0.36);
  font-size: 11px;
  letter-spacing: 1px;
}

.login-page__form {
  display: grid;
  align-content: center;
  gap: 30px;
  padding: 56px 56px 48px;
  background: #fff;
}

.login-page__form-head h2,
.login-page__form-head p {
  margin: 0;
}

.login-page__form-badge {
  display: inline-flex;
  padding: 6px 10px;
  border-radius: 999px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.login-page__form-head h2 {
  margin-top: 14px;
  color: var(--color-on-surface);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.6px;
}

.login-page__form-head p {
  margin-top: 7px;
  color: var(--color-on-surface-variant);
  font-size: 13px;
}

.login-page__fields {
  display: grid;
  gap: 18px;
}

.login-page__control {
  position: relative;
  display: flex;
  align-items: center;
}

.login-page__control > svg {
  position: absolute;
  left: 14px;
  z-index: 1;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: #98a6ba;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

.login-page__control .admin-input {
  height: 48px;
  padding-left: 42px;
  padding-right: 42px;
  border-radius: 12px;
  background: #f8fafd;
  font-size: 14px;
}

.login-page__control .admin-input:focus {
  background: #fff;
}

.login-page__eye {
  position: absolute;
  right: 8px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #8b9ab0;
  transition: background var(--transition-base), color var(--transition-base);
}

.login-page__eye:hover {
  background: #eef3fb;
  color: var(--color-primary);
}

.login-page__eye svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.login-page__submit {
  min-height: 50px;
  margin-top: 4px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.6px;
}

.login-page__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-top-color: #fff;
  border-radius: 50%;
  animation: login-spin 0.8s linear infinite;
}

.login-page__security {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  color: #8b9ab0;
  font-size: 11px;
  line-height: 1.5;
}

.login-page__security svg {
  width: 15px;
  height: 15px;
  flex: 0 0 auto;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@keyframes login-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 900px) {
  .login-page {
    padding: 16px;
  }

  .login-page__panel {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .login-page__intro {
    padding: 30px 26px 34px;
    gap: 26px;
  }

  .login-page__intro h1 {
    font-size: 30px;
  }

  .login-page__features,
  .login-page__copyright {
    display: none;
  }

  .login-page__form {
    padding: 32px 26px 30px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-page__spinner { animation: none; }
}
</style>
