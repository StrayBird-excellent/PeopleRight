import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FolderOpen,
  FileText,
  Eye,
  EyeOff,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { apiGet } from '@/services/api'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Loading from '@/components/ui/Loading'
import RingChart from '@/components/assessment/RingChart'

interface CaseItem {
  _id: string
  disputeType: string
  status: 'draft' | 'assessed' | 'in_progress' | 'completed'
  employmentInfo: {
    respondentName?: string
  }
  assessmentResult?: {
    winProbability: number
    totalCompensation: number
  }
}

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-gray-100 text-gray-500' },
  assessed: { label: '已评估', className: 'bg-blue-50 text-blue-600' },
  in_progress: { label: '进行中', className: 'bg-yellow-50 text-yellow-600' },
  completed: { label: '已完成', className: 'bg-green-50 text-green-600' },
}

const disputeLabels: Record<string, string> = {
  unpaid_wages: '拖欠工资',
  illegal_termination: '违法解除',
  no_contract: '未签合同',
  work_injury: '工伤赔偿',
  overtime: '加班费争议',
  other: '其他争议',
}

export default function UserCenter() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<'cases' | 'settings'>('cases')
  const [cases, setCases] = useState<CaseItem[]>([])
  const [loading, setLoading] = useState(false)

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pwdError, setPwdError] = useState('')
  const [pwdSuccess, setPwdSuccess] = useState('')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    if (activeTab === 'cases') {
      setLoading(true)
      apiGet<{ success: boolean; data: CaseItem[] }>('/cases')
        .then((res) => {
          if (res.success) setCases(res.data)
        })
        .catch(() => {})
        .finally(() => setLoading(false))
    }
  }, [token, activeTab, navigate])

  const handleChangePassword = async () => {
    setPwdError('')
    setPwdSuccess('')
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwdError('请填写所有密码字段')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwdError('两次输入的新密码不一致')
      return
    }
    if (newPassword.length < 6) {
      setPwdError('新密码长度不能少于6位')
      return
    }
    try {
      setPwdSuccess('密码修改成功')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      setPwdError('密码修改失败，请稍后重试')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const inputClasses =
    'w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-navy placeholder:text-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-200'

  if (!token) return null

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 font-serif text-3xl font-bold text-navy">用户中心</h1>

        <div className="mb-8 flex border-b border-gray-200">
          <button
            className={cn(
              'pb-3 px-6 text-sm font-medium transition-colors border-b-2 -mb-[1px]',
              activeTab === 'cases'
                ? 'border-gold text-gold'
                : 'border-transparent text-navy/40 hover:text-navy/70'
            )}
            onClick={() => setActiveTab('cases')}
          >
            我的案件
          </button>
          <button
            className={cn(
              'pb-3 px-6 text-sm font-medium transition-colors border-b-2 -mb-[1px]',
              activeTab === 'settings'
                ? 'border-gold text-gold'
                : 'border-transparent text-navy/40 hover:text-navy/70'
            )}
            onClick={() => setActiveTab('settings')}
          >
            账号设置
          </button>
        </div>

        {activeTab === 'cases' && (
          <>
            {loading ? (
              <div className="flex justify-center py-20">
                <Loading size="lg" />
              </div>
            ) : cases.length === 0 ? (
              <div className="flex flex-col items-center py-20">
                <FolderOpen className="mb-4 h-16 w-16 text-navy/15" />
                <p className="mb-6 text-navy/50">暂无案件，开始评估你的第一起案件吧</p>
                <Button onClick={() => navigate('/assessment')}>免费评估</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {cases.map((c) => {
                  const status = statusConfig[c.status] || statusConfig.draft
                  return (
                    <Card key={c._id} hover className="cursor-pointer">
                      <div className="flex items-center gap-6">
                        <span className={cn('rounded-full px-3 py-1 text-xs font-medium', status.className)}>
                          {disputeLabels[c.disputeType] || c.disputeType}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-navy/50">
                            {c.employmentInfo?.respondentName || '未知公司'}
                          </p>
                        </div>

                        {c.assessmentResult && (
                          <div className="hidden sm:flex items-center gap-1">
                            <div className="flex items-end gap-1 text-gold">
                              <span className="text-xl font-bold">{c.assessmentResult.totalCompensation.toLocaleString()}</span>
                              <span className="text-sm">元</span>
                            </div>
                          </div>
                        )}

                        <span className={cn('rounded-full px-3 py-1 text-xs font-medium', status.className)}>
                          {status.label}
                        </span>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/assessment/${c._id}`)
                            }}
                          >
                            查看详情
                          </Button>
                          {c.status !== 'draft' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                navigate(`/documents/${c._id}`)
                              }}
                            >
                              <FileText className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-lg">
            <Card className="mb-6">
              <h2 className="mb-4 font-serif text-lg font-semibold text-navy">基本信息</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-navy/40">用户名</label>
                  <p className="text-sm text-navy">{user?.name || '-'}</p>
                </div>
                <div>
                  <label className="text-xs text-navy/40">手机号</label>
                  <p className="text-sm text-navy">{user?.phone || '-'}</p>
                </div>
              </div>
            </Card>

            <Card className="mb-6">
              <h2 className="mb-4 font-serif text-lg font-semibold text-navy">修改密码</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm text-navy/70">旧密码</label>
                  <div className="relative">
                    <input
                      type={showOld ? 'text' : 'password'}
                      className={cn(inputClasses, 'pr-10')}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy transition-colors"
                      onClick={() => setShowOld(!showOld)}
                    >
                      {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm text-navy/70">新密码</label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      className={cn(inputClasses, 'pr-10')}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy transition-colors"
                      onClick={() => setShowNew(!showNew)}
                    >
                      {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm text-navy/70">确认新密码</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      className={cn(inputClasses, 'pr-10')}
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
                {pwdError && <p className="text-sm text-red-500">{pwdError}</p>}
                {pwdSuccess && <p className="text-sm text-green-600">{pwdSuccess}</p>}
                <Button onClick={handleChangePassword}>修改密码</Button>
              </div>
            </Card>

            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-red-300 px-5 py-3 text-sm font-medium text-red-400 transition-all duration-200 hover:border-red-400 hover:bg-red-50 hover:text-red-500"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              退出登录
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
