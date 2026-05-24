import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
    }
    return Promise.reject(error)
  }
)

export async function apiGet<T = unknown>(url: string, params?: Record<string, unknown>): Promise<T> {
  const res = await api.get<T>(url, { params })
  return res.data
}

export async function apiPost<T = unknown>(url: string, data?: Record<string, unknown>): Promise<T> {
  const res = await api.post<T>(url, data)
  return res.data
}

export async function apiPut<T = unknown>(url: string, data?: Record<string, unknown>): Promise<T> {
  const res = await api.put<T>(url, data)
  return res.data
}

export async function apiDelete<T = unknown>(url: string): Promise<T> {
  const res = await api.delete<T>(url)
  return res.data
}

export default api
