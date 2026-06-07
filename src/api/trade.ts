import type { KLine } from '@/types'
import { apiRequest } from './request'
import { contractRequest } from './contractRequest'
import { mockKlines, mockMarketAnalysis, mockAlgoOrders, mockSymbolConfig } from './mockData'

const USE_MOCK = true

export interface MarketData {
  price: string
  change: string
  changePercent: string
}

export interface AlgoOrder {
  algoId: number
  clientAlgoId: string
  algoType: string
  orderType: string
  symbol: string
  side: 'BUY' | 'SELL'
  positionSide: 'LONG' | 'SHORT'
  timeInForce: string
  quantity: string
  algoStatus: string
  actualOrderId?: number
  actualPrice?: string
  triggerPrice: string
  price: string
  tpTriggerPrice?: string
  tpPrice?: string
  slTriggerPrice?: string
  slPrice?: string
  tpOrderType?: string
  workingType: string
  closePosition: boolean
  reduceOnly: boolean
  createTime: number
  updateTime: number
  triggerTime: number
}

export interface AlgoOrderResponse {
  orders: AlgoOrder[]
  hasMore: boolean
  nextPage: number
}

export interface SymbolConfig {
  symbol: string
  marginType: 'CROSSED' | 'ISOLATED'
  separatedType: 'COMBINED' | 'SEPARATED'
  crossLeverage: string
  isolatedLongLeverage: string
  isolatedShortLeverage: string
}

export interface ChangeMarginTypeRequest {
  symbol: string
  marginType: 'CROSSED' | 'ISOLATED'
  separatedType?: 'COMBINED' | 'SEPARATED'
}

export interface UpdateLeverageRequest {
  symbol: string
  marginType?: 'CROSSED' | 'ISOLATED'
  crossLeverage?: string
  isolatedLongLeverage?: string
  isolatedShortLeverage?: string
}

export interface TradeRequest {
  symbol: string
  side: 'open' | 'close'
  positionSide: 'long' | 'short'
  amount: string
  leverage: number
}

export interface TradeResponse {
  orderId: string
  symbol: string
  side: string
  positionSide: string
  amount: string
  leverage: number
  entryPrice: string
  status: string
  createdAt: string
}

export const tradeApi = {
  /**
   * 获取K线数据
   * @see https://www.weex.com/api-doc/zh-CN/contract/Market_API/GetKlines
   */
  async getKlines(symbol: string, interval: string): Promise<KLine[]> {
    if (USE_MOCK) {
      return await new Promise((rs)=>{
        setTimeout(()=>{
          rs(mockKlines)
        },1000)
      })
      
    }
    return contractRequest.get<KLine[]>(`/market/klines?symbol=${symbol}&interval=${interval}`)
  },

  /**
   * 获取市场数据(价格/涨跌)
   */
  async getMarketData(symbol: string): Promise<MarketData> {
    if (USE_MOCK) {
      return {
        price: '487234.50',
        change: '+11234.50',
        changePercent: '+2.34%'
      }
    }
    return apiRequest.get<MarketData>(`/market/data?symbol=${symbol}`)
  },

  /**
   * 获取市场分析
   */
  async getMarketAnalysis(): Promise<string> {
    if (USE_MOCK) {
      return mockMarketAnalysis
    }
    return apiRequest.get<string>('/market/analysis')
  },

  async openPosition(data: TradeRequest): Promise<TradeResponse> {
    if (USE_MOCK) {
      return {
        orderId: Date.now().toString(36),
        symbol: data.symbol,
        side: data.side,
        positionSide: data.positionSide,
        amount: data.amount,
        leverage: data.leverage,
        entryPrice: '487234.50',
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    }
    return apiRequest.post<TradeResponse>('/trade/open', data)
  },

  async closePosition(data: TradeRequest): Promise<TradeResponse> {
    if (USE_MOCK) {
      return {
        orderId: Date.now().toString(36),
        symbol: data.symbol,
        side: data.side,
        positionSide: data.positionSide,
        amount: data.amount,
        leverage: data.leverage,
        entryPrice: '487234.50',
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    }
    return apiRequest.post<TradeResponse>('/trade/close', data)
  },

  async getPositions(): Promise<any[]> {
    if (USE_MOCK) {
      return []
    }
    return apiRequest.get('/trade/positions')
  },

  /**
   * 获取条件单历史
   * @see https://www.weex.com/api-doc/zh-CN/contract/Transaction_API/GetHistoricalPendingOrders
   */
  async getOrderHistory(symbol?: string, startTime?: number, endTime?: number, limit: number = 200): Promise<AlgoOrder[]> {
    if (USE_MOCK) {
      return mockAlgoOrders.filter(o => !symbol || o.symbol === symbol.toUpperCase())
    }
    const params: Record<string, any> = { limit }
    if (symbol) params.symbol = symbol
    if (startTime) params.startTime = startTime
    if (endTime) params.endTime = endTime
    const res = await contractRequest.get<AlgoOrderResponse>('/allAlgoOrders', params)
    return res.orders
  },

  /**
   * 查询交易对配置
   * @see https://www.weex.com/api-doc/zh-CN/contract/Account_API/GetSymbolConfig
   */
  async getSymbolConfig(symbol?: string): Promise<SymbolConfig[]> {
    if (USE_MOCK) {
      if (symbol) {
        return mockSymbolConfig.filter(c => c.symbol === symbol)
      }
      return mockSymbolConfig
    }
    const params = symbol ? { symbol } : {}
    return contractRequest.get<SymbolConfig[]>('/account/symbolConfig', params)
  },

  /**
   * 切换保证金模式
   * @see https://www.weex.com/api-doc/zh-CN/contract/Account_API/ChangeMarginModeTRADE
   */
  async changeMarginType(data: ChangeMarginTypeRequest): Promise<{ code: string; msg: string; requestTime: number }> {
    if (USE_MOCK) {
      return { code: '200', msg: 'success', requestTime: Date.now() }
    }
    return contractRequest.post('/account/marginType', data)
  },

  /**
   * 调整杠杆设置
   * @see https://www.weex.com/api-doc/zh-CN/contract/Account_API/UpdateLeverageTRADE
   */
  async updateLeverage(data: UpdateLeverageRequest): Promise<SymbolConfig> {
    if (USE_MOCK) {
      return {
        symbol: data.symbol,
        marginType: data.marginType || 'CROSSED',
        separatedType: 'COMBINED',
        crossLeverage: data.crossLeverage || '20',
        isolatedLongLeverage: data.isolatedLongLeverage || '20',
        isolatedShortLeverage: data.isolatedShortLeverage || '20'
      }
    }
    return contractRequest.post<SymbolConfig>('/account/leverage', data)
  }
}