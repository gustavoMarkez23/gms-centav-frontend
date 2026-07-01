import axios, { type InternalAxiosRequestConfig } from 'axios'

import { authClient } from './auth-client'
import { forceSignOut, tokenStore } from './token-store'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

type RetriableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<string | null> | null = null

function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= authClient
    .post<{ accessToken: string }>('/auth/refresh')
    .then(({ data }) => {
      tokenStore.set(data.accessToken)
      return data.accessToken
    })
    .catch(() => {
      forceSignOut()
      return null
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

apiClient.interceptors.response.use(
  (response) => response,
  async(error: unknown) => {
    if (axios.isAxiosError(error)) {
      const originalRequest = error.config as RetriableRequestConfig | undefined

      if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true
        const newToken = await refreshAccessToken()
        if (newToken) {
          originalRequest.headers.set('Authorization', `Bearer ${newToken}`)
          return apiClient(originalRequest)
        }
        return Promise.reject(new Error('Sessão expirada. Faça login novamente.'))
      }

      const message = error.response?.data?.message ?? error.message
      return Promise.reject(new Error(message))
    }
    return Promise.reject(error)
  },
)
