import CryptoJS from 'crypto-js'

/**
 * 创建 Weex API 签名
 * @param timestamp 时间戳（毫秒）
 * @param method 请求方法 GET/POST
 * @param requestPath 请求路径，如 /api/v3/allOrders
 * @param queryString 查询字符串，如 symbol=BTCUSDT&limit=200
 * @param secretKey 用户的 Secret Key
 * @returns BASE64 编码的签名字符串
 */
export function createWeexSignature(
  timestamp: string,
  method: string,
  requestPath: string,
  queryString: string,
  secretKey: string
): string {
  // 待签名字符串：timestamp + method + requestPath + "?" + queryString
  const message = timestamp + method.toUpperCase() + requestPath + '?' + queryString
  const signature = CryptoJS.HmacSHA256(message, secretKey)
  return CryptoJS.enc.Base64.stringify(signature)
}

/**
 * 获取用户凭证
 * 从 localStorage 获取当前登录用户的 apiKey、secretKey、passPhrase
 */
export function getUserCredentials(): { apiKey: string; secretKey: string; passPhrase: string } | null {
  try {
    const userStr = localStorage.getItem('aibc_exchange_user')
    if (!userStr) return null
    const user = JSON.parse(userStr)
    if (user.apiKey && user.secretKey && user.passPhrase) {
      return {
        apiKey: user.apiKey,
        secretKey: user.secretKey,
        passPhrase: user.passPhrase
      }
    }
    return null
  } catch {
    return null
  }
}