import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Copy, Download, FileText, Sparkles, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { apiPost } from '@/services/api'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

interface DocumentData {
  _id: string
  caseId: string
  type: string
  content: string
  createdAt: string
}

function renderContentAsParagraphs(content: string): string[] {
  return content.split('\n').filter((line) => line.trim() !== '')
}

function DocSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      {title && <h4 className="mb-2 font-semibold text-navy border-b border-gold/20 pb-1">{title}</h4>}
      {children}
    </div>
  )
}

export default function Documents() {
  const { caseId } = useParams<{ caseId: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [activeTab, setActiveTab] = useState<'arbitration_application' | 'evidence_list'>('arbitration_application')
  const [generating, setGenerating] = useState(false)
  const [documents, setDocuments] = useState<Record<string, DocumentData>>({})
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string>('')

  const currentDoc = documents[activeTab]

  const handleGenerate = async (type: string) => {
    if (!token) {
      navigate('/login')
      return
    }
    if (!caseId) {
      setError('请先完成案件评估，再生成法律文书')
      setTimeout(() => setError(''), 3000)
      return
    }
    setGenerating(true)
    setError('')
    try {
      const res = await apiPost<{ success: boolean; data: DocumentData }>('/documents/generate', {
        caseId,
        type,
      })
      if (res.success && res.data) {
        setDocuments((prev) => ({ ...prev, [type]: res.data }))
      } else {
        setError('生成失败，请稍后重试')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err: any) {
      const message = err?.response?.data?.error || '文书生成失败，请检查网络连接后重试'
      setError(message)
      setTimeout(() => setError(''), 5000)
    } finally {
      setGenerating(false)
    }
  }

  const handleExportPdf = () => {
    if (!caseId || !token) return
    window.open(`/api/documents/export/${caseId}?format=pdf`, '_blank')
  }

  const handleCopy = () => {
    if (currentDoc) {
      navigator.clipboard.writeText(currentDoc.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const tabs = [
    { key: 'arbitration_application' as const, label: '仲裁申请书' },
    { key: 'evidence_list' as const, label: '证据清单' },
  ]

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-2 text-center font-serif text-3xl font-bold text-navy">法律文书</h1>
        <p className="mb-8 text-center text-navy/50">一键生成专业的劳动仲裁法律文书</p>

        {error && (
          <div className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-red-600 animate-fade-in">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-6 flex justify-center">
          <div className="inline-flex rounded-xl bg-warm-dark p-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={cn(
                  'rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200',
                  activeTab === tab.key
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-navy/50 hover:text-navy'
                )}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {!currentDoc && (
          <div className="text-center py-20 animate-fade-in">
            <FileText className="mx-auto mb-4 h-16 w-16 text-navy/15" />
            <p className="mb-2 text-navy/50">
              尚未生成{activeTab === 'arbitration_application' ? '仲裁申请书' : '证据清单'}
            </p>
            <p className="mb-6 text-sm text-navy/30">
              {activeTab === 'arbitration_application'
                ? '将根据您的案件信息自动生成标准格式的劳动仲裁申请书'
                : '将根据您提供的证据情况自动生成分类证据清单'}
            </p>
            <Button size="lg" onClick={() => handleGenerate(activeTab)} loading={generating}>
              <Sparkles className="mr-2 h-5 w-5" />
              {generating ? 'AI生成中...' : '一键生成'}
            </Button>
          </div>
        )}

        {currentDoc && (
          <div className="flex flex-col gap-8 lg:flex-row">
            <div className="min-w-0 flex-1">
              <div className="mx-auto max-w-2xl rounded-lg bg-white p-10 shadow-xl shadow-navy/5 animate-fade-in">
                {activeTab === 'arbitration_application' ? (
                  <div className="space-y-5 text-sm leading-relaxed text-navy/80">
                    <div className="text-center border-b border-navy/10 pb-4 mb-4">
                      <h3 className="text-xl font-serif font-bold text-navy tracking-wide">
                        劳动仲裁申请书
                      </h3>
                    </div>
                    {renderContentAsParagraphs(currentDoc.content).map((line, i) => {
                      if (line.startsWith('此致')) {
                        return (
                          <DocSection key={i}>
                            <p className="text-navy">{line}</p>
                          </DocSection>
                        )
                      }
                      if (line.includes('劳动争议仲裁委员会')) {
                        return (
                          <p key={i} className="text-navy font-medium">{line}</p>
                        )
                      }
                      if (line.startsWith('申请人：') || line.startsWith('提交人：') || line.includes('年') && line.includes('月') && line.includes('日') && line.length < 25) {
                        return (
                          <div key={i} className="flex justify-end mt-8">
                            <div className="text-right">
                              <p className="text-navy">{line}</p>
                            </div>
                          </div>
                        )
                      }
                      if (line.startsWith('附件：') || /^\d+\./.test(line)) {
                        return (
                          <p key={i} className="text-navy/70 text-xs pl-4">{line}</p>
                        )
                      }
                      if (line.startsWith('《')) {
                        return (
                          <p key={i} className="text-navy/60 text-xs italic border-l-2 border-gold/30 pl-3 leading-relaxed">{line}</p>
                        )
                      }
                      const isHeading = line.endsWith('：') && line.length < 40
                      if (isHeading) {
                        return (
                          <DocSection key={i} title={line.replace('：', '')}>
                            <p className="text-navy/70">{'　'}</p>
                          </DocSection>
                        )
                      }
                      if (line.match(/^[一二三四五六七八九十]、/)) {
                        return (
                          <DocSection key={i}>
                            <p className="text-navy font-medium mb-2">{line}</p>
                          </DocSection>
                        )
                      }
                      return (
                        <p key={i} className="text-navy/70 leading-relaxed indent-8">{line}</p>
                      )
                    })}
                  </div>
                ) : (
                  <div className="space-y-4 text-sm leading-relaxed">
                    <div className="text-center border-b border-navy/10 pb-4 mb-4">
                      <h3 className="text-xl font-serif font-bold text-navy tracking-wide">
                        劳动仲裁证据清单
                      </h3>
                    </div>
                    {renderContentAsParagraphs(currentDoc.content).map((line, i) => {
                      if (line.includes('序号') && line.includes('证据名称')) {
                        const headers = line.split('|').filter(h => h.trim())
                        return (
                          <div key={i} className="overflow-hidden rounded-lg border border-gray-100">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-warm-dark/50">
                                  {headers.map((h, j) => (
                                    <th key={j} className="px-3 py-2 text-left font-medium text-navy/70">
                                      {h.trim()}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {renderContentAsParagraphs(currentDoc.content)
                                  .filter(l => l.startsWith('|') && !l.includes('---') && !l.includes('序号'))
                                  .map((row, ri) => {
                                    const cells = row.split('|').filter(c => c.trim())
                                    return (
                                      <tr key={ri} className="border-t border-gray-50">
                                        {cells.map((cell, ci) => (
                                          <td key={ci} className={cn(
                                            'px-3 py-2',
                                            ci === 0 ? 'text-navy/70' : ci === 1 ? 'text-navy font-medium' : 'text-navy/60'
                                          )}>
                                            {cell.trim()}
                                          </td>
                                        ))}
                                      </tr>
                                    )
                                  })}
                              </tbody>
                            </table>
                          </div>
                        )
                      }
                      if (line.includes('以上证据共计')) {
                        return (
                          <p key={i} className="text-navy/60 text-xs mt-4">{line}</p>
                        )
                      }
                      if (line.startsWith('提交人：')) {
                        return (
                          <div key={i} className="flex justify-end mt-6">
                            <div className="text-right">
                              <p className="text-navy">{line}</p>
                            </div>
                          </div>
                        )
                      }
                      if (line.includes('案件当事人：') || line.includes('劳动仲裁证据清单')) {
                        return null
                      }
                      return (
                        <p key={i} className="text-navy/70">{line}</p>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 lg:w-56">
              <div className="sticky top-24 space-y-3">
                <Card>
                  <h3 className="mb-4 font-medium text-navy">操作</h3>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full" size="sm" onClick={handleExportPdf}>
                      <Download className="mr-2 h-4 w-4" />
                      导出 PDF
                    </Button>
                    <Button variant="outline" className="w-full" size="sm" onClick={handleCopy}>
                      <Copy className="mr-2 h-4 w-4" />
                      {copied ? '已复制' : '复制全文'}
                    </Button>
                    <Button variant="ghost" className="w-full" size="sm" onClick={() => handleGenerate(activeTab)} loading={generating}>
                      <Sparkles className="mr-2 h-4 w-4" />
                      {generating ? '重新生成中...' : '重新生成'}
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
