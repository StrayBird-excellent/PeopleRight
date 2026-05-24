import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Scale, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/ui/Button'

export default function Register() {
  const navigate = useNavigate()
  const { register, loading } = useAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name || !phone || !password || !confirmPassword) {
      setError('请填写所有字段')
      return
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    if (password.length < 6) {
      setError('密码长度不能少于6位')
      return
    }

    try {
      await register(phone, password, name)
      navigate('/user/cases')
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败')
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
          <h1 className="font-serif text-2xl font-bold text-navy">注册劳动智援</h1>
          <p className="mt-2 text-sm text-navy/50">AI 劳动仲裁智能助手</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg shadow-navy/5">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy/70">姓名</label>
              <input
                type="text"
                className={inputClasses}
                placeholder="请输入您的姓名"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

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
                  placeholder="请设置密码（至少6位）"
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

            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy/70">确认密码</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  className={cn(inputClasses, 'pr-10')}
                  placeholder="请再次输入密码"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy transition-colors"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              注册
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-navy/50">
            已有账号？
            <Link to="/login" className="ml-1 text-gold hover:text-gold-dark transition-colors">
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
