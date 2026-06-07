<template>
  <div class="market-analysis">
    <div class="market-header">
      <div class="market-title">AI行情分析</div>
      <button class="btn-refresh" @click="handleRefresh" :disabled="loading">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M23 4v6h-6M1 20v-6h6"/>
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
        </svg>
        {{ loading ? '加载中...' : '刷新' }}
      </button>
    </div>
    <div class="market-content">
      <p class="market-text">{{ content }}</p>
      <p class="market-time">更新时间: {{ updateTime }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useWeexApi } from '@/composables/useWeexApi'

const { getMarketAnalysis } = useWeexApi()
const content = ref('')
const updateTime = ref('')
const loading = ref(false)

const fetchAnalysis = async () => {
  loading.value = true
  content.value = await getMarketAnalysis()
  updateTime.value = new Date().toLocaleString('zh-CN')
  loading.value = false
}

const handleRefresh = () => {
  fetchAnalysis()
}

onMounted(() => {
  fetchAnalysis()
})
</script>

<style scoped>
.market-analysis {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #2a3040;
}

.market-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.market-title {
  font-size: 16px;
  color: #fff;
}

.btn-refresh {
  background: #2a3040;
  color: #b7bdc6;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn-refresh:hover:not(:disabled) {
  background: #3a4050;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-refresh svg {
  width: 16px;
  height: 16px;
}

.market-content {
  background: #141824;
  border-radius: 8px;
  padding: 20px;
}

.market-text {
  font-size: 15px;
  line-height: 1.8;
  color: #b7bdc6;
}

.market-time {
  font-size: 13px;
  color: #484f5e;
  margin-top: 16px;
}
</style>