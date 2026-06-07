import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tradeApi, type SymbolConfig } from '@/api/trade'

export const useTradeStore = defineStore('trade', () => {
  const isAiAutoTradeEnabled = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const symbolConfig = ref<SymbolConfig | null>(null)

  const init = (enabled: boolean = false) => {
    isAiAutoTradeEnabled.value = enabled
    loadSymbolConfig()
  }

  const loadSymbolConfig = async (symbol: string = 'BTCUSDT') => {
    loading.value = true
    error.value = null
    try {
      const configs = await tradeApi.getSymbolConfig(symbol)
      if (configs.length > 0) {
        symbolConfig.value = configs[0]
      }
    } catch (err: any) {
      error.value = err.message || '获取交易对配置失败'
    } finally {
      loading.value = false
    }
  }

  const changeMarginType = async (marginType: 'CROSSED' | 'ISOLATED', separatedType?: 'COMBINED' | 'SEPARATED') => {
    if (!symbolConfig.value) return false
    loading.value = true
    error.value = null
    try {
      await tradeApi.changeMarginType({
        symbol: symbolConfig.value.symbol,
        marginType,
        separatedType
      })
      await loadSymbolConfig(symbolConfig.value.symbol)
      return true
    } catch (err: any) {
      error.value = err.message || '切换保证金模式失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const updateLeverage = async (params: {
    marginType?: 'CROSSED' | 'ISOLATED'
    crossLeverage?: string
    isolatedLongLeverage?: string
    isolatedShortLeverage?: string
  }) => {
    if (!symbolConfig.value) return false
    loading.value = true
    error.value = null
    try {
      await tradeApi.updateLeverage({
        symbol: symbolConfig.value.symbol,
        ...params
      })
      await loadSymbolConfig(symbolConfig.value.symbol)
      return true
    } catch (err: any) {
      error.value = err.message || '调整杠杆失败'
      return false
    } finally {
      loading.value = false
    }
  }

  const toggleAiAutoTrade = () => {
    isAiAutoTradeEnabled.value = !isAiAutoTradeEnabled.value
  }

  const setAiAutoTrade = (enabled: boolean) => {
    isAiAutoTradeEnabled.value = enabled
  }

  return {
    isAiAutoTradeEnabled,
    loading,
    error,
    symbolConfig,
    init,
    loadSymbolConfig,
    changeMarginType,
    updateLeverage,
    toggleAiAutoTrade,
    setAiAutoTrade
  }
})