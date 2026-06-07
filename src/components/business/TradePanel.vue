<template>
  <div class="trade-panel" :class="{ locked: isAiEnabled }">
    <div class="card-title">开仓/平仓</div>

    <!-- Margin Mode & Leverage Row -->
    <div class="mode-row">
      <button class="mode-btn" @click="openMarginModeDialog" :disabled="isAiEnabled || symbolConfigLoading">
        <span class="mode-label">{{ marginModeText }}</span>
        <span class="mode-arrow">▼</span>
      </button>
      <button class="mode-btn leverage-btn" @click="openLeverageDialog" :disabled="isAiEnabled || symbolConfigLoading">
        <span class="mode-label">{{ leverageText }}</span>
        <span class="mode-arrow">▼</span>
      </button>
    </div>

    <div class="trade-tabs">
      <div class="trade-tab open" :class="{ active: activeTab === 'open' }" @click="activeTab = 'open'">开仓</div>
      <div class="trade-tab close" :class="{ active: activeTab === 'close' }" @click="activeTab = 'close'">平仓</div>
    </div>
    <div class="trade-form">
      <div class="form-group">
        <label>交易对</label>
        <input type="text" value="BTC/USDT" disabled />
      </div>
      <div class="form-group">
        <label>数量 (BTC)</label>
        <input v-model="form.amount" type="number" placeholder="请输入数量" :disabled="isAiEnabled" />
      </div>
      <div class="trade-info">
        <div class="trade-info-item"><span>可开多</span><span>1.234 BTC</span></div>
        <div class="trade-info-item"><span>可开空</span><span>1.234 BTC</span></div>
        <div class="trade-info-item"><span>保证金</span><span>{{ calculateMargin() }} BTC</span></div>
        <div class="trade-info-item"><span>预估强平价</span><span>58,432 USDT</span></div>
      </div>
      <button class="btn-trade" :class="activeTab" :disabled="isAiEnabled" @click="handleTrade">
        {{ activeTab === 'open' ? '开仓' : '平仓' }}
      </button>
    </div>

    <!-- Margin Mode Dialog -->
    <div v-if="showMarginModeDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <span>调整交易模式</span>
          <button class="dialog-close" @click="closeMarginModeDialog">×</button>
        </div>
        <div class="dialog-content">
          <div class="mode-options">
            <button
              v-for="mode in marginModes"
              :key="mode.value"
              class="mode-option"
              :class="{ active: selectedMarginType === mode.value }"
              @click="selectedMarginType = mode.value"
            >
              <span class="option-title">{{ mode.label }}</span>
              <span class="option-desc">{{ mode.description }}</span>
            </button>
          </div>
          <div class="separated-options" v-if="selectedMarginType">
            <div class="separated-label">分仓模式</div>
            <div class="separated-btns">
              <button
                class="separated-btn"
                :class="{ active: selectedSeparatedType === 'COMBINED' }"
                @click="selectedSeparatedType = 'COMBINED'"
              >
                合仓
              </button>
              <button
                class="separated-btn"
                :class="{ active: selectedSeparatedType === 'SEPARATED' }"
                @click="selectedSeparatedType = 'SEPARATED'"
              >
                分仓
              </button>
            </div>
            <div class="separated-desc">{{ separatedTypeDesc }}</div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="btn-cancel" @click="closeMarginModeDialog">取消</button>
          <button class="btn-confirm" @click="confirmMarginMode">确认</button>
        </div>
      </div>
    </div>

    <!-- Leverage Dialog -->
    <div v-if="showLeverageDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <span>调整杠杆设置</span>
          <button class="dialog-close" @click="closeLeverageDialog">×</button>
        </div>
        <div class="dialog-content">
          <div class="leverage-info">
            <span>当前保证金模式：{{ currentConfig?.marginType === 'CROSSED' ? '全仓' : '逐仓' }}</span>
          </div>
          <div class="leverage-input-group" v-if="currentConfig?.marginType === 'CROSSED'">
            <label>全仓杠杆倍数</label>
            <input type="number" v-model="leverageInput.crossLeverage" min="1" max="125" />
          </div>
          <template v-else-if="currentConfig">
            <div class="leverage-input-group">
              <label>逐仓多单杠杆</label>
              <input type="number" v-model="leverageInput.isolatedLongLeverage" min="1" max="125" />
            </div>
            <div class="leverage-input-group">
              <label>逐仓空单杠杆</label>
              <input type="number" v-model="leverageInput.isolatedShortLeverage" min="1" max="125" />
            </div>
          </template>
        </div>
        <div class="dialog-footer">
          <button class="btn-cancel" @click="closeLeverageDialog">取消</button>
          <button class="btn-confirm" @click="confirmLeverage">确认</button>
        </div>
      </div>
    </div>

    <div v-if="isAiEnabled" class="trade-lock-overlay">
      <div class="trade-lock-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <div class="trade-lock-text">AI自动交易已开启</div>
      <div class="trade-lock-hint">关闭AI自动交易后可进行开仓/平仓操作</div>
    </div>
    <div v-if="isAiEnabled" class="ai-warning">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
      AI自动交易已开启，请关闭后再操作
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useTradeStore } from '@/stores/trade'

const tradeStore = useTradeStore()

const activeTab = ref('open')
const form = reactive({
  amount: '',
})
const showMarginModeDialog = ref(false)
const showLeverageDialog = ref(false)
const selectedMarginType = ref<'CROSSED' | 'ISOLATED'>('CROSSED')
const selectedSeparatedType = ref<'COMBINED' | 'SEPARATED'>('COMBINED')
const leverageInput = reactive({
  crossLeverage: '20',
  isolatedLongLeverage: '20',
  isolatedShortLeverage: '20'
})

const isAiEnabled = computed(() => tradeStore.isAiAutoTradeEnabled)
const currentConfig = computed(() => tradeStore.symbolConfig)
const symbolConfigLoading = computed(() => tradeStore.loading)

const marginModes = [
  {
    value: 'CROSSED' as const,
    label: '全仓',
    description: '所有仓位共享U本位合约账户中的保证金来避免仓位被强平。强平事件发生时，交易者可能损失所有的仓位和保证金。'
  },
  {
    value: 'ISOLATED' as const,
    label: '逐仓',
    description: '一定数量保证金被分配到仓位上。如果仓位保证金亏损到低于维持保证金的水平，仓位将被强平。在逐仓模式下，您可以为这个仓位添加和减少保证金。'
  }
]

const separatedTypeDesc = computed(() => {
  if (selectedSeparatedType.value === 'COMBINED') {
    return selectedMarginType.value === 'CROSSED'
      ? '同一方向（开多或开空）且同一交易对下单将合并为一个仓位。合仓模式下同一交易对最多只有多仓和空仓两个仓位。杠杆统一调整。当前交易对所有仓位共享保证金。'
      : '同一方向（开多或开空）且同一交易对下单将合并为一个仓位。合仓模式下同一交易对最多只有多仓和空仓两个仓位。杠杆统一调整。所有仓位保证金互相独立。'
  } else {
    return selectedMarginType.value === 'CROSSED'
      ? '同一方向（开多或开空）且同一交易对下可开设多个仓位。分仓模式下新开单不会与已有仓位合并。当前交易对所有仓位共享保证金。'
      : '同一方向（开多或开空）且同一交易对下可开设多个仓位。分仓模式下新开单不会与已有仓位合并，且所有仓位保证金互相独立。'
  }
})

const marginModeText = computed(() => {
  if (!currentConfig.value) return '全仓'
  return currentConfig.value.marginType === 'CROSSED' ? '全仓' : '逐仓'
})

const leverageText = computed(() => {
  if (!currentConfig.value) return '20x'
  if (currentConfig.value.marginType === 'CROSSED') {
    return currentConfig.value.crossLeverage + 'x'
  }
  return currentConfig.value.isolatedLongLeverage + 'x' + ' / ' + currentConfig.value.isolatedShortLeverage + 'x'
})

const calculateMargin = () => {
  const leverage = currentConfig.value?.marginType === 'CROSSED'
    ? parseInt(currentConfig.value.crossLeverage)
    : parseInt(currentConfig.value?.isolatedLongLeverage || '20')
  if (!form.amount || !leverage) return '0.00'
  return (parseFloat(form.amount) / leverage).toFixed(4)
}

const openMarginModeDialog = () => {
  if (!currentConfig.value) return
  selectedMarginType.value = currentConfig.value.marginType
  selectedSeparatedType.value = currentConfig.value.separatedType
  showMarginModeDialog.value = true
}

const closeMarginModeDialog = () => {
  showMarginModeDialog.value = false
}

const confirmMarginMode = async () => {
  const success = await tradeStore.changeMarginType(selectedMarginType.value, selectedSeparatedType.value)
  if (success) {
    closeMarginModeDialog()
  }
}

const openLeverageDialog = () => {
  if (!currentConfig.value) return
  leverageInput.crossLeverage = currentConfig.value.crossLeverage
  leverageInput.isolatedLongLeverage = currentConfig.value.isolatedLongLeverage
  leverageInput.isolatedShortLeverage = currentConfig.value.isolatedShortLeverage
  showLeverageDialog.value = true
}

const closeLeverageDialog = () => {
  showLeverageDialog.value = false
}

const confirmLeverage = async () => {
  const params: any = {}
  if (currentConfig.value?.marginType === 'CROSSED') {
    params.marginType = 'CROSSED'
    params.crossLeverage = leverageInput.crossLeverage
  } else {
    params.marginType = 'ISOLATED'
    params.isolatedLongLeverage = leverageInput.isolatedLongLeverage
    params.isolatedShortLeverage = leverageInput.isolatedShortLeverage
  }
  const success = await tradeStore.updateLeverage(params)
  if (success) {
    closeLeverageDialog()
  }
}

const handleTrade = () => {
  if (isAiEnabled.value) return
  alert(`${activeTab.value === 'open' ? '开仓' : '平仓'}操作: 数量 ${form.amount} BTC`)
}

onMounted(() => {
  // symbol config is loaded by tradeStore.init() in DashboardView
})
</script>

<style scoped>
.trade-panel {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #2a3040;
  position: relative;
}

.trade-panel.locked {
  border-color: #4a3520;
}

.card-title {
  font-size: 16px;
  color: #fff;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #2a3040;
}

.mode-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.mode-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #141824;
  border: 1px solid #2a3040;
  border-radius: 8px;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-btn:hover:not(:disabled) {
  border-color: #f0b90b;
}

.mode-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.mode-label {
  font-weight: 500;
}

.mode-arrow {
  font-size: 10px;
  color: #848e9c;
}

.trade-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.trade-tab {
  flex: 1;
  padding: 10px;
  text-align: center;
  background: #141824;
  border-radius: 8px;
  font-size: 14px;
  color: #848e9c;
  cursor: pointer;
  transition: all 0.2s;
}

.trade-tab:hover {
  background: #2a3040;
}

.trade-tab.open.active {
  background: #00c087;
  color: #fff;
}

.trade-tab.close.active {
  background: #e8433a;
  color: #fff;
}

.trade-form {
  position: relative;
  z-index: 1;
}

.trade-form .form-group {
  margin-bottom: 12px;
}

.trade-form input {
  width: 100%;
  padding: 10px 12px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
}

.trade-form input:focus {
  outline: none;
  border-color: #f0b90b;
}

.trade-form input:disabled {
  opacity: 0.5;
}

.trade-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 16px 0;
  font-size: 12px;
  color: #848e9c;
}

.trade-info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: #141824;
  border-radius: 6px;
}

.trade-info-item span:last-child {
  color: #b7bdc6;
}

.btn-trade {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-trade.open {
  background: #00c087;
  color: #fff;
}

.btn-trade.close {
  background: #e8433a;
  color: #fff;
}

.btn-trade:disabled {
  background: #2a3040;
  color: #484f5e;
  cursor: not-allowed;
}

/* Dialog Styles */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: #1a1f2e;
  border-radius: 12px;
  padding: 28px;
  width: 480px;
  max-width: 90%;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #fff;
  font-size: 16px;
}

.dialog-close {
  background: none;
  border: none;
  color: #848e9c;
  font-size: 24px;
  cursor: pointer;
}

.dialog-content {
  margin-bottom: 20px;
}

.mode-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mode-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 12px 16px;
  background: #141824;
  border: 2px solid #2a3040;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.mode-option:hover {
  border-color: #3a4050;
}

.mode-option.active {
  border-color: #f0b90b;
  background: #2a2520;
}

.option-title {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  margin-bottom: 4px;
}

.option-desc {
  font-size: 12px;
  color: #848e9c;
  line-height: 1.4;
}

.separated-options {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #2a3040;
}

.separated-label {
  font-size: 13px;
  color: #848e9c;
  margin-bottom: 12px;
}

.separated-btns {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.separated-btn {
  flex: 1;
  padding: 10px;
  background: #141824;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #b7bdc6;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.separated-btn:hover {
  border-color: #3a4050;
}

.separated-btn.active {
  border-color: #f0b90b;
  color: #f0b90b;
}

.separated-desc {
  font-size: 11px;
  color: #848e9c;
  line-height: 1.4;
}

.leverage-info {
  font-size: 12px;
  color: #848e9c;
  margin-bottom: 16px;
}

.leverage-input-group {
  margin-bottom: 12px;
}

.leverage-input-group label {
  display: block;
  font-size: 12px;
  color: #848e9c;
  margin-bottom: 6px;
}

.leverage-input-group input {
  width: 100%;
  padding: 10px 12px;
  background: #0d1117;
  border: 1px solid #2a3040;
  border-radius: 6px;
  color: #fff;
  font-size: 13px;
}

.leverage-input-group input:focus {
  outline: none;
  border-color: #f0b90b;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 28px;
}

.btn-cancel,
.btn-confirm {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #2a3040;
  color: #b7bdc6;
  border: none;
}

.btn-confirm {
  background: #f0b90b;
  color: #000;
  border: none;
}

.btn-cancel:hover {
  opacity: 0.8;
}

.btn-confirm:hover {
  opacity: 0.8;
}

/* Lock Overlay */
.trade-lock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(42, 48, 64, 0.95);
  border-radius: 12px;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.trade-lock-icon {
  width: 48px;
  height: 48px;
  background: #4a3520;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trade-lock-icon svg {
  width: 24px;
  height: 24px;
  color: #f0b90b;
}

.trade-lock-text {
  font-size: 14px;
  color: #f0b90b;
  font-weight: 500;
}

.trade-lock-hint {
  font-size: 12px;
  color: #848e9c;
}

.ai-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #2d1f0a;
  padding: 10px 12px;
  border-radius: 6px;
  margin-top: 12px;
  font-size: 12px;
  color: #f0b90b;
}

.ai-warning svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
</style>