import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Scale, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/ui/Button'

export default function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuth()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!phone || !password) {
      setError('请填写手机号和密码')
      return
    }

    try {
      await login(phone, password)
      navigate('/user/cases')
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败')
    }
  }

  const inputClasses =
    'w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-navy placeholder:text-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-200'

  return (
    <div className="flex min-h-screen items-center justify-center bg-warm px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-gold/10">
            <Scale className="h-8 w-8 text-gold" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-navy">登录劳动智援</h1>
          <p className="mt-2 text-sm text-navy/50">AI 劳动仲裁智能助手</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg shadow-navy/5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy/70">手机号</label>
              <input
                type="tel"
                className={inputClasses}
                placeholder="请输入手机号"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy/70">密码</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={cn(inputClasses, 'pr-10')}
                  placeholder="请输入密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              登录
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-navy/50">
            还没有账号？
            <Link to="/register" className="ml-1 text-gold hover:text-gold-dark transition-colors">
              立即注册
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
