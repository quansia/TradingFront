import axios, { type AxiosInstance, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { createWeexSignature, getUserCredentials } from '@/utils/weexSignature'

const CONTRACT_DOMAIN = 'https://api-contract.weex.com'
const CONTRACT_API_CONTEXT = '/capi/v3'
const CONTRACT_BASE_URL = CONTRACT_DOMAIN + CONTRACT_API_CONTEXT

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface ApiError {
  code: number
  message: string
}

class ContractApiRequest {
  private instance: AxiosInstance

  constructor() {
    this.instance = axios.create({
      baseURL: CONTRACT_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    this.instance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const credentials = getUserCredentials()
        if (credentials) {
          const timestamp = Date.now().toString()
          const method = config.method?.toUpperCase() || 'GET'
          const requestPath = CONTRACT_API_CONTEXT + (config.url?.split('?')[0] || config.url || '')
          const queryString = config.url?.split('?')[1] || ''
          const signature = createWeexSignature(
            timestamp,
            method,
            requestPath,
            queryString,
            credentials.secretKey
          )
          config.headers.set('ACCESS-KEY', credentials.apiKey)
          config.headers.set('ACCESS-SIGN', signature)
          config.headers.set('ACCESS-PASSPHRASE', credentials.passPhrase)
          config.headers.set('ACCESS-TIMESTAMP', timestamp)
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        return response
      },
      (error: AxiosError<ApiError>) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('aibc_exchange_auth_token')
          localStorage.removeItem('aibc_exchange_user')
          window.location.href = '/'
        }
        return Promise.reject(error)
      }
    )
  }

  async get<T>(url: string, params?: object): Promise<T> {
    const response = await this.instance.get<ApiResponse<T>>(url, { params })
    return response.data.data
  }

  async post<T>(url: string, data?: object): Promise<T> {
    const response = await this.instance.post<ApiResponse<T>>(url, data)
    return response.data.data
  }

  async put<T>(url: string, data?: object): Promise<T> {
    const response = await this.instance.put<ApiResponse<T>>(url, data)
    return response.data.data
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.instance.delete<ApiResponse<T>>(url)
    return response.data.data
  }
}

export const contractRequest = new ContractApiRequest()