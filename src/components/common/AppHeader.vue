<template>
  <header class="app-header">
    <div class="header-content">
      <h1 class="logo" @click="router.push('/dashboard')">
        <svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 2L4 8v16l12 6 12-6V8L16 2zm0 2.5L25.5 9 16 13.5 6.5 9 16 4.5zM6 10.5l8 4v8.5l-8-4V10.5zm20 0v8.5l-8 4V14.5l8-4z"/></svg>
        AibcExchange
      </h1>
      <nav class="nav" v-if="authStore.isAuthenticated">
        <div class="user-info" @click="router.push('/profile')">
          <div class="user-avatar">{{ avatarText }}</div>
          <span class="username">{{ authStore.currentUser?.username }}</span>
        </div>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const avatarText = computed(() => {
  return authStore.currentUser?.username?.charAt(0).toUpperCase() || 'U'
})

const handleLogout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<style scoped>
.app-header {
  background: linear-gradient(180deg, #1a1f2e 0%, #141824 100%);
  padding: 16px 0;
  border-bottom: 1px solid #2a3040;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 20px;
  font-weight: bold;
  color: #f0b90b;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  cursor: pointer;
}

.logo svg {
  width: 28px;
  height: 28px;
}

.nav {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.user-avatar {
  width: 36px;
  height: 36px;
  background: #f0b90b;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #000;
  font-weight: bold;
  font-size: 14px;
}

.username {
  color: #b7bdc6;
  font-size: 14px;
}

.logout-btn {
  background: #2a3040;
  color: #b7bdc6;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #3a4050;
  color: #fff;
}
</style>