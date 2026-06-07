import type { KLine } from '@/types'
import { tradeApi } from '@/api/trade'

export const useWeexApi = () => {
  const getKlines = async (symbol: string = 'BTCUSDT', interval: string = '1h'): Promise<KLine[]> => {
    try {
      return await tradeApi.getKlines(symbol, interval)
    } catch (error) {
      console.error('Failed to fetch klines:', error)
      return []
    }
  }

  const getMarketAnalysis = async (): Promise<string> => {
    try {
      return await tradeApi.getMarketAnalysis()
    } catch (error) {
      console.error('Failed to fetch market analysis:', error)
      return '获取市场分析失败，请稍后重试。'
    }
  }

  return {
    getKlines,
    getMarketAnalysis
  }
}