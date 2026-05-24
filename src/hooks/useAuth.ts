import { create } from 'zustand'
import axios from 'axios'

interface User {
  id: string
  name: string
  phone: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  login: (phone: string, password: string) => Promise<void>
  register: (phone: string, password: string, name: string) => Promise<void>
  logout: () => void
  fetchProfile: () => Promise<void>
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,

  login: async (phone, password) => {
    set({ loading: true })
    try {
      const res = await axios.post('/api/auth/login', { phone, password })
      const { token, user } = res.data
      localStorage.setItem('token', token)
      set({ user, token, loading: false })
    } catch (err: any) {
      set({ loading: false })
      const message = err?.response?.data?.error || '登录失败，请检查手机号和密码'
      throw new Error(message)
    }
  },

  register: async (phone, password, name) => {
    set({ loading: true })
    try {
      const res = await axios.post('/api/auth/register', { phone, password, name })
      const { token, user } = res.data
      localStorage.setItem('token', token)
      set({ user, token, loading: false })
    } catch (err: any) {
      set({ loading: false })
      const message = err?.response?.data?.error || '注册失败，请稍后重试'
      throw new Error(message)
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  fetchProfile: async () => {
    const { token } = get()
    if (!token) return
    set({ loading: true })
    try {
      const res = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      set({ user: res.data, loading: false })
    } catch (err: any) {
      set({ loading: false })
      if (err?.response?.status === 401) {
        localStorage.removeItem('token')
        set({ token: null, user: null })
      }
    }
  },
}))
