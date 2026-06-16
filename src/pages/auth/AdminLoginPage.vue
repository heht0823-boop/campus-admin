<template>
  <div class="login-page">
    <section class="login-page__panel surface-card">
      <aside class="login-page__intro">
        <div class="login-page__brand">校园一站式服务</div>
        <h1>University One-Stop</h1>
        <p>管理端会直接对接真实管理员接口，统一处理用户、班级、课程、公告与统计报表的全流程操作</p>
        <ul>
          <li>仅允许管理员账号访问</li>
          <li>所有页面围绕真实接口字段渲染</li>
          <li>支持稳定的增删改查与结果反馈</li>
        </ul>
      </aside>

      <div class="login-page__form">
        <div class="section-title">
          <h1>管理员登录</h1>
          <p>请输入管理员学号/工号与密码</p>
        </div>

        <form class="login-page__fields" @submit.prevent="handleSubmit">
          <div class="field">
            <label for="studentId">学号 / 工号</label>
            <input
              id="studentId"
              v-model="form.studentId"
              class="admin-input"
              type="text"
              placeholder="例如：AD2024001"
            />
            <p v-if="fieldError('studentId')" class="field__error">{{ fieldError('studentId') }}</p>
          </div>
          <div class="field">
            <label for="password">密码</label>
            <input
              id="password"
              v-model="form.password"
              class="admin-input"
              type="password"
              placeholder="请输入密码"
            />
            <p v-if="fieldError('password')" class="field__error">{{ fieldError('password') }}</p>
          </div>

          <button
            class="admin-button admin-button--primary login-page__submit"
            type="submit"
            :disabled="authStore.isLoading || isSubmitting"
          >
            {{ authStore.isLoading || isSubmitting ? '登录中...' : '进入管理台' }}
          </button>
        </form>
      </div>
    </section>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminForm } from '@/composables/useAdminForm'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { accountId, required } from '@/utils/validators'

// 管理端登录页：只允许管理员角色通过路由守卫进入后台。
const authStore = useAuthStore()
const uiStore = useUiStore()
const route = useRoute()
const router = useRouter()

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
  min-height: 100vh;
  padding: 40px;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 20% 20%, rgba(134, 160, 205, 0.16), transparent 24%),
    linear-gradient(160deg, #1b3557 0%, #274684 36%, #f7f9fb 36%, #f7f9fb 100%);
}

.login-page__panel {
  width: min(1120px, 100%);
  min-height: 680px;
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  overflow: hidden;
}

.login-page__intro {
  background: linear-gradient(180deg, #082a57 0%, #082145 100%);
  color: #fff;
  padding: 56px 48px;
  display: grid;
  align-content: space-between;

  h1,
  p,
  ul {
    margin: 0;
  }

  h1 {
    font: var(--font-display);
    font-size: 42px;
  }

  p {
    color: rgba(255, 255, 255, 0.76);
    max-width: 420px;
    line-height: 1.8;
  }

  ul {
    padding-left: 18px;
    display: grid;
    gap: 8px;
    color: rgba(255, 255, 255, 0.82);
  }
}

.login-page__brand {
  display: inline-flex;
  align-items: center;
  padding: 10px 14px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.1);
  width: fit-content;
}

.login-page__form {
  padding: 72px 64px;
  display: grid;
  align-content: center;
  gap: 32px;
  background: rgba(255, 255, 255, 0.96);
}

.login-page__fields {
  display: grid;
  gap: 20px;
}

.login-page__submit {
  min-height: 52px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .login-page {
    padding: 16px;
  }

  .login-page__panel {
    grid-template-columns: 1fr;
  }

  .login-page__intro,
  .login-page__form {
    padding: 32px 24px;
  }
}
</style>
