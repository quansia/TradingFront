<template>
  <div class="auth-form">
    <div class="tabs">
      <button :class="{ active: activeTab === 'login' }" @click="activeTab = 'login'">登录</button>
      <button :class="{ active: activeTab === 'register' }" @click="activeTab = 'register'">注册</button>
    </div>

    <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="form">
      <div class="form-group">
        <label>用户名 / 邮箱</label>
        <input v-model="loginForm.username" type="text" placeholder="请输入用户名或邮箱" required />
      </div>
      <div class="form-group">
        <label>密码</label>
        <input v-model="loginForm.password" type="password" placeholder="请输入密码" required />
      </div>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" class="submit-btn" :disabled="authStore.loading">
        {{ authStore.loading ? '登录中...' : '登录' }}
      </button>
    </form>

    <form v-else @submit.prevent="handleRegister" class="form">
      <div class="form-group">
        <label>用户名</label>
        <input v-model="registerForm.username" type="text" placeholder="3-20位字母、数字、下划线" required />
      </div>
      <div class="form-group">
        <label>邮箱</label>
        <input v-model="registerForm.email" type="email" placeholder="请输入邮箱" required />
      </div>
      <div class="form-group">
        <label>密码</label>
        <input v-model="registerForm.password" type="password" placeholder="至少6位" required />
      </div>
      <div class="form-group">
        <label>确认密码</label>
        <input v-model="registerForm.confirmPassword" type="password" placeholder="再次输入密码" required />
      </div>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" class="submit-btn" :disabled="authStore.loading">
        {{ authStore.loading ? '注册中...' : '注册' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref<'login' | 'register'>('login')
const error = ref('')

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const handleLogin = async () => {
  error.value = ''
  const success = await authStore.login({
    username: loginForm.username,
    password: loginForm.password
  })
  if (success) {
    if (authStore.isBusinessProfileComplete()) {
      router.push('/dashboard')
    } else {
      router.push('/profile')
    }
  } else {
    error.value = authStore.error || '用户名或密码错误'
  }
}

const handleRegister = async () => {
  error.value = ''
  if (registerForm.password !== registerForm.confirmPassword) {
    error.value = '两次密码输入不一致'
    return
  }
  if (registerForm.password.length < 6) {
    error.value = '密码至少6个字符'
    return
  }
  const result = await authStore.register({
    username: registerForm.username,
    email: registerForm.email,
    password: registerForm.password,
    confirmPassword: registerForm.confirmPassword
  })
  if (result.success) {
    router.push('/profile')
  } else {
    error.value = result.error || '注册失败'
  }
}
</script>

<style scoped>
.auth-form {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 32px;
  border: 1px solid #2a3040;
  width: 100%;
  max-width: 400px;
}

.tabs {
  display: flex;
  background: #141824;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 24px;
}

.tabs button {
  flex: 1;
  padding: 10px;
  text-align: center;
  background: none;
  border: none;
  color: #848e9c;
  cursor: pointer;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.tabs button.active {
  background: #f0b90b;
  color: #000;
  font-weight: 600;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  color: #848e9c;
  font-size: 12px;
  margin-bottom: 8px;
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
  box-sizing: border-box;
}

.form-group input::placeholder {
  color: #484f5e;
}

.form-group input:focus {
  outline: none;
  border-color: #f0b90b;
}

.error {
  color: #e8433a;
  font-size: 14px;
  margin: 8px 0;
}

.submit-btn {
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

.submit-btn:hover:not(:disabled) {
  background: #ddb00a;
  transform: translateY(-1px);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>