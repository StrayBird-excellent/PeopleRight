import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { 
  Scale, 
  User, 
  Briefcase, 
  Gavel, 
  MessageSquare, 
  Play, 
  CheckCircle, 
  X,
  Settings,
  ChevronDown,
  Trophy,
  AlertCircle,
  Search,
  Filter,
  Clock,
  Building2,
  TrendingUp,
  ArrowRight,
  Plus,
  RefreshCw,
  LogIn,
  Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { apiPost, apiGet } from '@/services/api'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Loading from '@/components/ui/Loading'

interface Message {
  role: 'employer' | 'employee'
  content: string
  timestamp: string
}

interface CaseItem {
  _id: string
  disputeType: string
  status: string
  createdAt: string
  updatedAt: string
  basicInfo?: {
    applicantName?: string
    respondentName?: string
  }
  employmentInfo?: {
    position?: string
    monthlySalary?: number
    startDate?: string
  }
  assessmentResult?: {
    winProbability?: number
    totalCompensation?: number
  }
}

interface CourtState {
  status: 'config' | 'select-case' | 'debating' | 'judging' | 'result'
  caseId: string | null
  selectedCase: CaseItem | null
  chatHistory: Message[]
  judgment: string
  winner: string
}

const disputeLabels: Record<string, string> = {
  unpaid_wages: '拖欠工资',
  illegal_termination: '违法解除劳动合同',
  no_contract: '未签订劳动合同',
  work_injury: '工伤赔偿',
  overtime: '加班费争议',
  other: '其他劳动争议',
}

const disputeColors: Record<string, string> = {
  unpaid_wages: 'bg-orange-100 text-orange-700',
  illegal_termination: 'bg-red-100 text-red-700',
  no_contract: 'bg-purple-100 text-purple-700',
  work_injury: 'bg-blue-100 text-blue-700',
  overtime: 'bg-green-100 text-green-700',
  other: 'bg-gray-100 text-gray-700',
}

const statusLabels: Record<string, string> = {
  draft: '草稿',
  assessed: '已评估',
  in_progress: '进行中',
  completed: '已完成',
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-500',
  assessed: 'bg-blue-100 text-blue-600',
  in_progress: 'bg-yellow-100 text-yellow-600',
  completed: 'bg-green-100 text-green-600',
}

export default function Court() {
  const { caseId: paramCaseId } = useParams<{ caseId: string }>()
  const navigate = useNavigate()
  const { token, user, loading: authLoading, fetchProfile } = useAuth()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isRedirecting, setIsRedirecting] = useState(false)

  const [apiKey, setApiKey] = useState(() => localStorage.getItem('courtApiKey') || '')
  const [showApiKeyModal, setShowApiKeyModal] = useState(!localStorage.getItem('courtApiKey'))
  const [cases, setCases] = useState<CaseItem[]>([])
  const [courtState, setCourtState] = useState<CourtState>({
    status: 'select-case',
    caseId: paramCaseId || null,
    selectedCase: null,
    chatHistory: [],
    judgment: '',
    winner: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<string>('all')

  useEffect(() => {
    if (authLoading) {
      return
    }

    if (!token) {
      setIsRedirecting(true)
      const timer = setTimeout(() => {
        navigate('/login')
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [token, authLoading, navigate])

  useEffect(() => {
    if (token && !authLoading) {
      if (!user) {
        fetchProfile()
      }
      loadCases()
    }
  }, [token, authLoading])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [courtState.chatHistory])

  const filteredCases = useMemo(() => {
    let result = cases

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(c => 
        c._id.toLowerCase().includes(query) ||
        disputeLabels[c.disputeType]?.toLowerCase().includes(query) ||
        c.basicInfo?.applicantName?.toLowerCase().includes(query) ||
        c.basicInfo?.respondentName?.toLowerCase().includes(query) ||
        c.employmentInfo?.position?.toLowerCase().includes(query)
      )
    }

    if (selectedFilter !== 'all') {
      result = result.filter(c => c.disputeType === selectedFilter)
    }

    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [cases, searchQuery, selectedFilter])

  const loadCases = async (showLoading = true) => {
    if (showLoading) setIsRefreshing(true)
    try {
      const res = await apiGet<{ success: boolean; data: CaseItem[] }>('/cases')
      if (res.success && res.data) {
        setCases(res.data)
        if (paramCaseId && !courtState.caseId) {
          const matchedCase = res.data.find(c => c._id === paramCaseId)
          setCourtState(prev => ({ 
            ...prev, 
            caseId: paramCaseId,
            selectedCase: matchedCase || null 
          }))
        }
      } else {
        setError('获取案件列表失败')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err: any) {
      console.error('Failed to load cases:', err)
      setError(err?.response?.data?.error || '获取案件列表失败，请检查网络连接')
      setTimeout(() => setError(''), 5000)
    } finally {
      if (showLoading) setIsRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setError('')
    loadCases(true)
  }

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('courtApiKey', apiKey.trim())
      setShowApiKeyModal(false)
    }
  }

  const handleSelectCase = (caseItem: CaseItem) => {
    setCourtState(prev => ({ 
      ...prev, 
      caseId: caseItem._id,
      selectedCase: caseItem 
    }))
  }

  const startCourt = async () => {
    if (!courtState.caseId) return
    setIsLoading(true)
    setError('')
    try {
      const res = await apiPost('/court/start', {
        caseId: courtState.caseId,
        userApiKey: apiKey || undefined,
      })
      if (res.success && res.data) {
        setCourtState(prev => ({
          ...prev,
          status: 'debating',
          chatHistory: res.data.chatHistory,
        }))
      } else {
        setError(res?.message || '启动法庭失败')
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || '启动法庭失败')
    } finally {
      setIsLoading(false)
    }
  }

  const continueDebate = async () => {
    setIsLoading(true)
    setError('')
    try {
      const res = await apiPost('/court/debate', {
        caseId: courtState.caseId,
        chatHistory: courtState.chatHistory,
        userApiKey: apiKey || undefined,
      })
      if (res.success && res.data) {
        setCourtState(prev => ({
          ...prev,
          chatHistory: res.data.chatHistory,
        }))
      } else {
        setError(res?.message || '辩论失败')
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || '辩论失败')
    } finally {
      setIsLoading(false)
    }
  }

  const requestJudgment = async () => {
    setIsLoading(true)
    setError('')
    setCourtState(prev => ({ ...prev, status: 'judging' }))
    try {
      const res = await apiPost('/court/judge', {
        caseId: courtState.caseId,
        chatHistory: courtState.chatHistory,
        userApiKey: apiKey || undefined,
      })
      if (res.success && res.data) {
        setCourtState(prev => ({
          ...prev,
          status: 'result',
          judgment: res.data.judgment,
          winner: res.data.winner,
        }))
      } else {
        setError(res?.message || '裁决失败')
        setCourtState(prev => ({ ...prev, status: 'debating' }))
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || '裁决失败')
      setCourtState(prev => ({ ...prev, status: 'debating' }))
    } finally {
      setIsLoading(false)
    }
  }

  const resetCourt = () => {
    setCourtState({
      status: 'select-case',
      caseId: courtState.caseId,
      selectedCase: null,
      chatHistory: [],
      judgment: '',
      winner: '',
    })
  }

  if (authLoading || isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-warm to-white">
        <div className="text-center">
          {isRedirecting ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold/10 mb-6">
                <AlertCircle className="h-10 w-10 text-gold" />
              </div>
              <h2 className="text-2xl font-bold text-navy mb-3">
                请先登录
              </h2>
              <p className="text-navy/60 mb-6">
                AI 法庭功能需要登录后才能使用
              </p>
              <div className="flex items-center justify-center gap-2 text-navy/40">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>正在跳转到登录页面...</span>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold/10 mb-6">
                <Loader2 className="h-10 w-10 text-gold animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-navy mb-3">
                正在加载...
              </h2>
              <p className="text-navy/60">
                请稍候
              </p>
            </>
          )}
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <Layout>
      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md mx-4 rounded-2xl bg-white p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <Settings className="h-6 w-6 text-gold" />
              <h2 className="text-xl font-semibold text-navy">AI 配置</h2>
            </div>
            <p className="mb-4 text-sm text-navy/60">
              为了获得更好的辩论体验，您可以配置自己的 DeepSeek API Key。
              如果不配置，将使用系统默认的 API Key。
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-navy/80 mb-2">
                  DeepSeek API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="请输入您的 DeepSeek API Key"
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    localStorage.setItem('courtApiKey', '')
                    setShowApiKeyModal(false)
                  }}
                >
                  跳过
                </Button>
                <Button className="flex-1" onClick={saveApiKey}>
                  保存配置
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 text-gold text-sm font-medium mb-4">
            <Gavel className="h-4 w-4" />
            AI 在线法庭
          </div>
          <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
            模拟仲裁法庭
          </h1>
          <p className="mt-2 text-navy/50">
            观看 AI 律师之间的精彩辩论，体验真实仲裁过程
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-red-600">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {courtState.status === 'select-case' && (
          <div className="max-w-3xl mx-auto">
            <Card className="overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-navy to-navy/90">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">选择案件</h3>
                    <p className="text-sm text-white/60">从您的案件列表中选择一个案件进行模拟仲裁</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
                      title="刷新案件列表"
                    >
                      <RefreshCw className={cn(
                        'h-5 w-5 text-white/80', 
                        isRefreshing && 'animate-spin'
                      )} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 border-b border-gray-100">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/30" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索案件编号、当事人、纠纷类型..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
                    />
                  </div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy/30" />
                    <select
                      value={selectedFilter}
                      onChange={(e) => setSelectedFilter(e.target.value)}
                      className="appearance-none pl-10 pr-8 py-2.5 rounded-lg border border-gray-200 bg-white focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all cursor-pointer"
                    >
                      <option value="all">全部类型</option>
                      {Object.entries(disputeLabels).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {isRefreshing ? (
                  <div className="flex items-center justify-center py-12">
                    <Loading size="sm" />
                  </div>
                ) : filteredCases.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-navy/5 mb-4">
                      <MessageSquare className="h-8 w-8 text-navy/15" />
                    </div>
                    <h4 className="text-lg font-medium text-navy/70 mb-2">
                      {searchQuery ? '未找到匹配的案件' : '暂无案件'}
                    </h4>
                    <p className="text-sm text-navy/50 mb-6">
                      {searchQuery 
                        ? '请尝试调整搜索条件' 
                        : '您还没有创建任何案件评估'}
                    </p>
                    <Button onClick={() => navigate('/assessment')}>
                      <Plus className="mr-2 h-4 w-4" />
                      创建案件评估
                    </Button>
                  </div>
                ) : (
                  <div className="p-2">
                    {filteredCases.map((caseItem) => (
                      <button
                        key={caseItem._id}
                        onClick={() => handleSelectCase(caseItem)}
                        className={cn(
                          'w-full text-left p-4 rounded-xl border transition-all mb-2 last:mb-0',
                          courtState.caseId === caseItem._id
                            ? 'border-gold bg-gold/5 shadow-md shadow-gold/10'
                            : 'border-gray-100 hover:border-gold/30 hover:bg-gray-50'
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium text-navy">
                                案件 #{caseItem._id.slice(-8)}
                              </span>
                              <span className={cn(
                                'px-2 py-0.5 rounded-full text-xs font-medium',
                                disputeColors[caseItem.disputeType]
                              )}>
                                {disputeLabels[caseItem.disputeType]}
                              </span>
                              <span className={cn(
                                'px-2 py-0.5 rounded-full text-xs font-medium',
                                statusColors[caseItem.status]
                              )}>
                                {statusLabels[caseItem.status]}
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              {caseItem.basicInfo?.respondentName && (
                                <div className="flex items-center gap-2 text-navy/60">
                                  <Building2 className="h-3.5 w-3.5" />
                                  <span>{caseItem.basicInfo.respondentName}</span>
                                </div>
                              )}
                              {caseItem.employmentInfo?.position && (
                                <div className="flex items-center gap-2 text-navy/60">
                                  <Briefcase className="h-3.5 w-3.5" />
                                  <span>{caseItem.employmentInfo.position}</span>
                                </div>
                              )}
                              {caseItem.employmentInfo?.monthlySalary && (
                                <div className="flex items-center gap-2 text-navy/60">
                                  <TrendingUp className="h-3.5 w-3.5" />
                                  <span>¥{caseItem.employmentInfo.monthlySalary.toLocaleString()}/月</span>
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-navy/40">
                                <Clock className="h-3.5 w-3.5" />
                                <span>{new Date(caseItem.updatedAt).toLocaleDateString('zh-CN')}</span>
                              </div>
                            </div>

                            {caseItem.assessmentResult && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <div className="flex items-center gap-4 text-sm">
                                  <div className="flex items-center gap-1">
                                    <span className="text-navy/60">胜诉概率</span>
                                    <span className={cn(
                                      'font-semibold',
                                      caseItem.assessmentResult.winProbability >= 60 
                                        ? 'text-green-600' 
                                        : caseItem.assessmentResult.winProbability >= 40 
                                          ? 'text-yellow-600' 
                                          : 'text-red-600'
                                    )}>
                                      {caseItem.assessmentResult.winProbability}%
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <span className="text-navy/60">预估赔偿</span>
                                    <span className="font-semibold text-navy">
                                      ¥{caseItem.assessmentResult.totalCompensation?.toLocaleString() || 0}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                          <ArrowRight className={cn(
                            'h-5 w-5 transition-transform',
                            courtState.caseId === caseItem._id 
                              ? 'text-gold translate-x-1' 
                              : 'text-navy/30'
                          )} />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {courtState.selectedCase && (
                <div className="px-6 py-4 border-t border-gray-100 bg-warm/50">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-navy/60">已选择案件</p>
                      <p className="font-medium text-navy">
                        #{courtState.selectedCase._id.slice(-8)} - {disputeLabels[courtState.selectedCase.disputeType]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-navy/60">
                      <Settings className="h-4 w-4" />
                      <button
                        onClick={() => setShowApiKeyModal(true)}
                        className="text-gold hover:underline"
                      >
                        修改 API Key
                      </button>
                    </div>
                  </div>
                  <Button 
                    size="lg" 
                    className="w-full" 
                    onClick={startCourt} 
                    loading={isLoading}
                    disabled={courtState.selectedCase.status !== 'assessed'}
                  >
                    <Play className="mr-2 h-5 w-5" />
                    {courtState.selectedCase.status !== 'assessed' 
                      ? '请先完成案件评估'
                      : isLoading 
                        ? '启动中...' 
                        : '启动法庭辩论'}
                  </Button>
                  {courtState.selectedCase.status !== 'assessed' && (
                    <p className="text-center text-xs text-navy/40 mt-2">
                      只有已评估的案件才能进行模拟仲裁
                    </p>
                  )}
                </div>
              )}
            </Card>
          </div>
        )}

        {(courtState.status === 'debating' || courtState.status === 'judging') && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <Card className="h-full flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
                      <Gavel className="h-5 w-5 text-gold" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-navy">仲裁法庭</h3>
                      <p className="text-sm text-navy/50">案件 #{courtState.caseId?.slice(-8)}</p>
                    </div>
                  </div>
                  <button
                    onClick={resetCourt}
                    className="p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <X className="h-5 w-5 text-navy/50" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {courtState.chatHistory.map((msg, index) => (
                    <div
                      key={index}
                      className={cn(
                        'flex gap-3',
                        msg.role === 'employer' ? 'flex-row' : 'flex-row-reverse'
                      )}
                    >
                      <div className={cn(
                        'w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center',
                        msg.role === 'employer' ? 'bg-red-100' : 'bg-blue-100'
                      )}>
                        {msg.role === 'employer' ? (
                          <Briefcase className="h-5 w-5 text-red-600" />
                        ) : (
                          <User className="h-5 w-5 text-blue-600" />
                        )}
                      </div>
                      <div className={cn(
                        'max-w-[80%]',
                        msg.role === 'employer' ? 'text-left' : 'text-right'
                      )}>
                        <div className={cn(
                          'text-xs font-medium mb-1',
                          msg.role === 'employer' ? 'text-red-600' : 'text-blue-600'
                        )}>
                          {msg.role === 'employer' ? '企业方律师' : '劳动者律师'}
                        </div>
                        <div className={cn(
                          'rounded-2xl px-4 py-3 text-sm leading-relaxed',
                          msg.role === 'employer'
                            ? 'bg-red-50 text-navy rounded-tl-none'
                            : 'bg-blue-50 text-navy rounded-tr-none'
                        )}>
                          {msg.content}
                        </div>
                        <div className="text-xs text-navy/30 mt-1">
                          {new Date(msg.timestamp).toLocaleString('zh-CN')}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && courtState.status === 'debating' && (
                    <div className="flex justify-center py-4">
                      <Loading size="sm" />
                    </div>
                  )}
                  {courtState.status === 'judging' && (
                    <div className="text-center py-8">
                      <Gavel className="mx-auto h-12 w-12 text-gold/50 mb-4 animate-pulse" />
                      <p className="text-navy/60">仲裁员正在审议...</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="px-6 py-4 border-t border-gray-100">
                  <Button
                    className="w-full"
                    onClick={courtState.chatHistory.length >= 6 ? requestJudgment : continueDebate}
                    loading={isLoading}
                  >
                    {courtState.chatHistory.length >= 6 ? (
                      <>
                        <Gavel className="mr-2 h-5 w-5" />
                        请求裁决
                      </>
                    ) : (
                      <>
                        <MessageSquare className="mr-2 h-5 w-5" />
                        继续辩论
                      </>
                    )}
                  </Button>
                  {courtState.chatHistory.length < 6 && (
                    <p className="text-center text-xs text-navy/40 mt-2">
                      已进行 {courtState.chatHistory.length} 轮辩论（建议至少 6 轮）
                    </p>
                  )}
                </div>
              </Card>
            </div>

            <div className="lg:w-64 space-y-4">
              <Card className="p-4">
                <h4 className="font-medium text-navy mb-3">辩论双方</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-navy">劳动者律师</div>
                      <div className="text-xs text-navy/50">AI 代理</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                      <Briefcase className="h-4 w-4 text-red-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-navy">企业方律师</div>
                      <div className="text-xs text-navy/50">AI 代理</div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h4 className="font-medium text-navy mb-3">辩论进度</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-navy/60">已完成轮次</span>
                    <span className="font-medium text-navy">
                      {courtState.chatHistory.length} / 6+
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-gold transition-all duration-500"
                      style={{ width: `${Math.min(100, (courtState.chatHistory.length / 6) * 100)}%` }}
                    />
                  </div>
                </div>
              </Card>

              {courtState.selectedCase && (
                <Card className="p-4">
                  <h4 className="font-medium text-navy mb-3">案件信息</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-navy/60">纠纷类型</span>
                      <span className="text-navy">{disputeLabels[courtState.selectedCase.disputeType]}</span>
                    </div>
                    {courtState.selectedCase.assessmentResult && (
                      <div className="flex justify-between">
                        <span className="text-navy/60">胜诉概率</span>
                        <span className={cn(
                          'font-medium',
                          courtState.selectedCase.assessmentResult.winProbability >= 60 
                            ? 'text-green-600' 
                            : 'text-yellow-600'
                        )}>
                          {courtState.selectedCase.assessmentResult.winProbability}%
                        </span>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}

        {courtState.status === 'result' && (
          <div className="max-w-3xl mx-auto">
            <Card className="overflow-hidden">
              <div className={cn(
                'px-6 py-8 text-center',
                courtState.winner === 'employee' 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
                  : 'bg-gradient-to-r from-red-600 to-red-700'
              )}>
                {courtState.winner === 'employee' ? (
                  <Trophy className="mx-auto h-16 w-16 text-white/90 mb-4" />
                ) : (
                  <AlertCircle className="mx-auto h-16 w-16 text-white/90 mb-4" />
                )}
                <h2 className="text-2xl font-bold text-white mb-2">
                  裁决结果
                </h2>
                <div className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium',
                  courtState.winner === 'employee'
                    ? 'bg-green-400/30 text-green-100'
                    : 'bg-red-400/30 text-red-100'
                )}>
                  {courtState.winner === 'employee' ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      劳动者胜诉
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4" />
                      劳动者败诉
                    </>
                  )}
                </div>
              </div>

              <div className="p-6">
                <h3 className="font-semibold text-navy mb-4">仲裁裁决书</h3>
                <div className="prose prose-sm max-w-none text-navy/80 leading-relaxed whitespace-pre-wrap">
                  {courtState.judgment}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
                <Button variant="outline" onClick={resetCourt}>
                  重新开始
                </Button>
                <Button onClick={() => navigate('/user/cases')}>
                  返回案件列表
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  )
}