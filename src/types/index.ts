export interface User {
  id: string
  username: string
  password: string
  email: string
  apiKey?: string
  secretKey?: string
  passPhrase?: string
  aiAutoTradeEnabled: boolean
  createdAt: string
}

export interface Opinion {
  id: string
  userId: string
  startTime: string
  endTime?: string
  content: string
  weight: 1 | 2 | 3 | 4 | 5
  status: 'pending' | 'running'
  createdAt: string
}

/**
 * K线数据结构
 * Weex API返回格式: [openTime, open, high, low, close, volume, closeTime, quoteVolume, trades, takerBuyVolume, takerBuyQuoteVolume]
 */
export type KLine = [
  number,    // 0: openTime - 开盘时间戳
  string,    // 1: open - 开盘价
  string,    // 2: high - 最高价
  string,    // 3: low - 最低价
  string,    // 4: close - 收盘价
  string,    // 5: volume - 成交量（基础资产）
  number,    // 6: closeTime - 收盘时间戳
  string,    // 7: quoteVolume - 成交额（计价资产）
  number,    // 8: trades - 成交笔数
  string,    // 9: takerBuyVolume - 主动买入成交量（基础资产）
  string     // 10: takerBuyQuoteVolume - 主动买入成交额（计价资产）
]

export interface AuthCredentials {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  password: string
  confirmPassword: string
  email: string
}