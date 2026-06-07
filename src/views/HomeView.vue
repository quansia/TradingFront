<template>
  <div class="home-view">
    <header class="header">
      <div class="header-inner">
        <div class="logo">
          <svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 2L4 8v16l12 6 12-6V8L16 2zm0 2.5L25.5 9 16 13.5 6.5 9 16 4.5zM6 10.5l8 4v8.5l-8-4V10.5zm20 0v8.5l-8 4V14.5l8-4z"/></svg>
          AibcExchange
        </div>
        <nav class="nav-links">
          <a href="#">功能介绍</a>
          <a href="#">关于平台</a>
          <a href="#">帮助中心</a>
        </nav>
      </div>
    </header>

    <div class="hero">
      <div class="hero-content">
        <h1>AI驱动的<br><span>加密货币智能交易</span></h1>
        <p>集成先进AI技术，实时K线分析，智能开仓平仓决策。<br>让您的交易更智能、更安全、更高效。</p>
        <div class="features">
          <div class="feature">
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
            <span>AI自动交易</span>
          </div>
          <div class="feature">
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18 9l-5-6-4 8-3-2"/></svg>
            </div>
            <span>实时K线图</span>
          </div>
          <div class="feature">
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            </div>
            <span>行情分析</span>
          </div>
          <div class="feature">
            <div class="feature-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10M6 20V4M18 20v-6"/></svg>
            </div>
            <span>专业工具</span>
          </div>
        </div>
      </div>
      <AuthForm />
    </div>

    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import AuthForm from '@/components/auth/AuthForm.vue'
import AppFooter from '@/components/common/AppFooter.vue'
</script>

<style scoped>
.home-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0a0e17;
  color: #e0e0e0;
}

.header {
  background: linear-gradient(180deg, #1a1f2e 0%, #141824 100%);
  padding: 20px 0;
  border-bottom: 1px solid #2a3040;
  flex-shrink: 0;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #f0b90b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo svg {
  width: 32px;
  height: 32px;
}

.nav-links a {
  color: #848e9c;
  text-decoration: none;
  margin-left: 24px;
  font-size: 14px;
  transition: color 0.2s;
}

.nav-links a:hover {
  color: #f0b90b;
}

.hero {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 20px;
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 60px;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
}

.hero-content h1 {
  font-size: 48px;
  font-weight: bold;
  color: #fff;
  line-height: 1.2;
  margin-bottom: 20px;
}

.hero-content h1 span {
  color: #f0b90b;
}

.hero-content p {
  font-size: 18px;
  color: #848e9c;
  line-height: 1.6;
  margin-bottom: 32px;
}

.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.feature {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #b7bdc6;
}

.feature-icon {
  width: 40px;
  height: 40px;
  background: #1e2433;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-icon svg {
  width: 20px;
  height: 20px;
  color: #f0b90b;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
    padding: 40px 20px;
  }

  .features {
    justify-content: center;
  }
}
</style>