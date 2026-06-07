<template>
  <div class="ai-toggle" :class="{ active: isEnabled }">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="ai-icon">
      <path d="M12 2a10 10 0 1 0 10 10H12V2z"/>
      <path d="M12 2a10 10 0 0 1 10 10"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
    <span class="toggle-label">AI自动交易</span>
    <div class="toggle-switch" :class="{ active: isEnabled }" @click="handleToggle"></div>
    <div class="status-wrapper">
      <div class="status-pulse"></div>
      <span class="ai-status">{{ isEnabled ? '运行中' : '已关闭' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTradeStore } from '@/stores/trade'

const tradeStore = useTradeStore()

const isEnabled = computed(() => tradeStore.isAiAutoTradeEnabled)

const handleToggle = () => {
  tradeStore.toggleAiAutoTrade()
}
</script>

<style scoped>
.ai-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: #1a1f2e;
  border-radius: 12px;
  border: 1px solid #2a3040;
  transition: box-shadow 0.3s;
  margin-bottom: 20px;
  box-shadow: 0 0 15px rgba(132, 142, 156, 0.85);
}

.ai-toggle.active {
  border-color: #00c087;
  box-shadow: 0 0 20px rgba(0, 192, 135, 0.3);
}

.ai-icon {
  color: #f0b90b;
  transition: color 0.3s;
}

.ai-toggle.active .ai-icon {
  color: #00c087;
}

.toggle-label {
  font-size: 14px;
  color: #f0b90b;
  font-weight: 500;
}

.status-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-pulse {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #484f5e;
  transition: background 0.3s;
}

.ai-toggle.active .status-pulse {
  background: #00c087;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.ai-status {
  font-size: 14px;
  font-weight: 500;
  color: #848e9c;
  transition: color 0.3s;
}

.ai-toggle.active .ai-status {
  color: #00c087;
}

.toggle-switch {
  position: relative;
  width: 44px;
  height: 24px;
  background: #1a3d2e;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.3s;
}

.toggle-switch.active {
  background: #00c087;
}

.toggle-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.3s;
}

.toggle-switch.active::after {
  transform: translateX(20px);
}
</style>