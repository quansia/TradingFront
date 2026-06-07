<template>
  <div class="profile-view">
    <AppHeader />
    <div class="container">
      <h1 class="page-title">{{ isNewUser ? '完善业务信息' : '个人信息' }}</h1>
      <p class="page-desc">{{ isNewUser ? '请填写以下业务必填项' : '请修改您的信息' }}</p>

      <div class="card">
        <div v-if="isNewUser" class="required-notice">
          <p>以下三项为业务必填项，请仔细填写</p>
          <ul>
            <li>API_KEY - 用于连接交易所API</li>
            <li>SECRET_KEY - 交易所密钥</li>
            <li>PASS_PHRASE - 密钥口令</li>
          </ul>
        </div>

        <template v-if="!isNewUser">
          <div class="card-title">基本信息</div>
        </template>

        <form @submit.prevent="handleSubmit">
          <template v-if="!isNewUser">
            <div class="form-row">
              <div class="form-group">
                <label>用户名</label>
                <input v-model="form.username" type="text" disabled />
              </div>
              <div class="form-group">
                <label>邮箱</label>
                <input v-model="form.email" type="email" />
              </div>
            </div>
            <div class="form-group">
              <label>新密码 (不修改请留空)</label>
              <input v-model="form.password" type="password" placeholder="至少6位" />
            </div>
          </template>

          <div v-if="!isNewUser" class="card-title" style="margin-top: 32px;">业务必填信息</div>

          <div class="form-group">
            <label>API_KEY <span>*</span></label>
            <input v-model="form.apiKey" type="text" placeholder="请输入您的API_KEY" required />
          </div>
          <div class="form-group">
            <label>SECRET_KEY <span>*</span></label>
            <input v-model="form.secretKey" type="text" placeholder="请输入您的SECRET_KEY" required />
            <p class="hint">密钥将加密存储，请妥善保管</p>
          </div>
          <div class="form-group">
            <label>PASS_PHRASE <span>*</span></label>
            <input v-model="form.passPhrase" type="password" placeholder="请输入您的PASS_PHRASE" required />
          </div>

          <p v-if="error" class="error">{{ error }}</p>
          <button type="submit" class="btn-primary">保存</button>
        </form>
      </div>
    </div>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const error = ref('')

const form = reactive({
  username: '',
  email: '',
  password: '',
  apiKey: '',
  secretKey: '',
  passPhrase: ''
})

const isNewUser = computed(() => {
  return !form.apiKey || !form.secretKey || !form.passPhrase
})

onMounted(() => {
  if (!authStore.currentUser) {
    router.push('/')
    return
  }
  form.username = authStore.currentUser.username
  form.email = authStore.currentUser.email
  form.apiKey = authStore.currentUser.apiKey || ''
  form.secretKey = authStore.currentUser.secretKey || ''
  form.passPhrase = authStore.currentUser.passPhrase || ''
})

const handleSubmit = () => {
  error.value = ''

  if (!authStore.currentUser) {
    error.value = '用户未登录'
    return
  }

  if (form.password && form.password.length < 6) {
    error.value = '密码至少6位'
    return
  }

  const updateData: any = {
    email: form.email,
    apiKey: form.apiKey,
    secretKey: form.secretKey,
    passPhrase: form.passPhrase
  }

  if (form.password) {
    updateData.password = form.password
  }

  userStore.updateProfile(updateData)
  router.push('/dashboard')
}
</script>

<style scoped>
.profile-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0a0e17;
  color: #e0e0e0;
}

.container {
  flex: 1;
  max-width: 600px;
  margin: 60px auto;
  padding: 0 20px;
  width: 100%;
}

.page-title {
  text-align: center;
  margin-bottom: 12px;
  font-size: 28px;
  color: #fff;
}

.page-desc {
  text-align: center;
  color: #848e9c;
  margin-bottom: 40px;
  font-size: 14px;
}

.card {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 32px;
  border: 1px solid #2a3040;
}

.card-title {
  font-size: 18px;
  color: #fff;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #2a3040;
}

.required-notice {
  background: #2d1f0a;
  border: 1px solid #4a3520;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.required-notice p {
  color: #f0b90b;
  font-size: 14px;
}

.required-notice ul {
  color: #b7bdc6;
  font-size: 13px;
  margin-top: 8px;
  padding-left: 20px;
}

.required-notice li {
  margin-top: 4px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  color: #848e9c;
  font-size: 12px;
  margin-bottom: 8px;
}

.form-group label span {
  color: #f0b90b;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 8px;
  color: #fff;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input::placeholder {
  color: #484f5e;
}

.form-group input:focus {
  outline: none;
  border-color: #f0b90b;
}

.form-group input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hint {
  color: #484f5e;
  font-size: 12px;
  margin-top: 6px;
}

.error {
  color: #e8433a;
  font-size: 14px;
  margin: 16px 0;
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: #f0b90b;
  color: #000;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #ddb00a;
}
</style>