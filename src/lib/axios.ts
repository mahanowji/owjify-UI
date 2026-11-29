import axios from 'axios'
import { clearAuthSession, getStoredAuthValue, saveRefreshedTokens } from './authStorage'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

// Request Interceptor: Attach Access Token
apiClient.interceptors.request.use((config) => {
  const token = getStoredAuthValue('accessToken') || localStorage.getItem('owjify_token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response Interceptor: Handle Token Refresh on 401
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: unknown) => void
  reject: (reason?: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error)
    } else {
      promise.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Avoid looping if the refresh request itself fails
      if (originalRequest.url?.includes('/auth/refresh-token') || originalRequest.url?.includes('/auth/login')) {
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            if (token && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return apiClient(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const accessToken = getStoredAuthValue('accessToken')
      const refreshToken = getStoredAuthValue('refreshToken')

      if (!refreshToken || !accessToken) {
        clearAuthSession()
        isRefreshing = false
        return Promise.reject(error)
      }

      try {
        const refreshResponse = await axios.post(`${baseURL}/auth/refresh-token`, {
          accessToken,
          refreshToken,
        })

        const data = refreshResponse.data?.data || refreshResponse.data
        const newAccessToken = data.accessToken
        const newRefreshToken = data.refreshToken

        if (newAccessToken) {
          saveRefreshedTokens(newAccessToken, newRefreshToken)

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          }

          processQueue(null, newAccessToken)
          return apiClient(originalRequest)
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null)
        clearAuthSession()
        return Promise.reject(refreshErr)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)
