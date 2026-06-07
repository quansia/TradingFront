const STORAGE_KEY = 'aibc_exchange_'

export const storage = {
  get<T>(key: string): T | null {
    const data = localStorage.getItem(STORAGE_KEY + key)
    if (data) {
      try {
        return JSON.parse(data) as T
      } catch {
        return null
      }
    }
    return null
  },

  set<T>(key: string, value: T): void {
    localStorage.setItem(STORAGE_KEY + key, JSON.stringify(value))
  },

  remove(key: string): void {
    localStorage.removeItem(STORAGE_KEY + key)
  },

  clear(): void {
    Object.keys(localStorage)
      .filter(key => key.startsWith(STORAGE_KEY))
      .forEach(key => localStorage.removeItem(key))
  }
}

export const AuthStorage = {
  getToken: () => storage.get<string>('auth_token'),
  setToken: (token: string) => storage.set('auth_token', token),
  removeToken: () => storage.remove('auth_token')
}

export const UserStorage = {
  getUser: () => storage.get<import('@/types').User>('user'),
  setUser: (user: import('@/types').User) => storage.set('user', user),
  removeUser: () => storage.remove('user')
}

export const OpinionStorage = {
  getOpinions: () => storage.get<import('@/types').Opinion[]>('opinions') || [],
  setOpinions: (opinions: import('@/types').Opinion[]) => storage.set('opinions', opinions)
}