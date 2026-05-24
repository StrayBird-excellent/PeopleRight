import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FileText, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { useAssessment } from '@/hooks/useAssessment'
import { apiGet } from '@/services/api'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import RingChart from '@/components/assessment/RingChart'
import RiskCard from '@/components/assessment/RiskCard'
import Loading from '@/components/ui/Loading'
import Card from '@/components/ui/Card'

interface CompensationItem {
  category: string
  amount: number
  basis: string
  confidence: number
}

interface Risk {
  level: 'high' | 'medium' | 'low'
  description: string
  mitigation: string
}

interface LegalBasis {
  law: string
  article: string
  content: string
}

interface AssessmentData {
  winProbability: number
  compensationItems: CompensationItem[]
  totalCompensation: number
  risks: Risk[]
  suggestions: string[]
  legalBasis: LegalBasis[]
}

export default function AssessmentResult() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { token } = useAuth()
  const { result } = useAssessment()
  const [data, setData] = useState<AssessmentData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id && id !== 'guest' && token) {
      setLoading(true)
      apiGet<{ success: boolean; data: { assessmentResult: AssessmentData } }>(`/cases/${id}`)
        .then((res) => {
          if (res.success && res.data.assessmentResult) {
            setData(res.data.assessmentResult)
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false))
    } else if (result) {
      setData({
        winProbability: result.score,
        compensationItems: [
          { category: '拖欠工资', amount: 15000, basis: '根据劳动合同约定及实际出勤天数计算', confidence: 85 },
          { category: '违法解除赔偿金', amount: 30000, basis: '根据《劳动合同法》第四十七条', confidence: 70 },
          { category: '未休年假补偿', amount: 5000, basis: '根据《职工带薪年休假条例》', confidence: 60 },
        ],
        totalCompensation: 50000,
        risks: [
          { level: 'medium', description: '劳动合同缺失，可能影响部分赔偿主张的举证', mitigation: '请收集工资银行流水、工作证、同事证言等能证明劳动关系的材料' },
          { level: 'low', description: '社保未足额缴纳的证据链较完整，该部分胜诉把握较大', mitigation: '保持现有证据的完整性，建议将社保记录打印盖章' },
          { level: 'high', description: '加班费主张缺乏考勤记录支持，可能无法全额获得支持', mitigation: '寻找微信/钉钉工作沟通记录、加班期间邮件往来等间接证据' },
        ],
        suggestions: result.recommendations,
        legalBasis: [
          { law: '中华人民共和国劳动合同法', article: '第四十七条', content: '经济补偿按劳动者在本单位工作的年限，每满一年支付一个月工资的标准向劳动者支付。' },
          { law: '中华人民共和国劳动合同法', article: '第八十七条', content: '用人单位违反本法规定解除或者终止劳动合同的，应当依照本法第四十七条规定的经济补偿标准的二倍向劳动者支付赔偿金。' },
        ],
      })
    }
  }, [id, token, result])

  const confidenceColor = (v: number) => {
    if (v >= 80) return 'text-green-600 bg-green-50'
    if (v >= 60) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  if (loading || !data) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loading size="lg" />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="mb-2 text-center font-serif text-3xl font-bold text-navy">评估结果</h1>
        <p className="mb-10 text-center text-navy/50">AI 智能分析报告</p>

        <div className="mb-10 grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col items-center justify-center py-10">
            <RingChart percentage={data.winProbability} size={200} />
            <p className="mt-4 text-sm text-navy/50">胜诉概率</p>
          </Card>
          <Card className="flex flex-col items-center justify-center py-10">
            <p className="text-sm text-navy/50">预估赔偿总额</p>
            <p className="mt-2 font-serif text-5xl font-bold text-gold">
              ¥{data.totalCompensation.toLocaleString()}
            </p>
          </Card>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 font-serif text-xl font-semibold text-navy">赔偿明细</h2>
          <div className="overflow-hidden rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-warm-dark/50 text-left">
                  <th className="px-4 py-3 font-medium text-navy/70">赔偿项目</th>
                  <th className="px-4 py-3 font-medium text-navy/70">金额</th>
                  <th className="px-4 py-3 font-medium text-navy/70">计算依据</th>
                  <th className="px-4 py-3 font-medium text-navy/70">置信度</th>
                </tr>
              </thead>
              <tbody>
                {data.compensationItems.map((item, i) => (
                  <tr key={i} className="border-t border-gray-50">
                    <td className="px-4 py-3 font-medium text-navy">{item.category}</td>
                    <td className="px-4 py-3 text-gold font-medium">¥{item.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-navy/60 max-w-xs">{item.basis}</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs font-medium', confidenceColor(item.confidence))}>
                        {item.confidence}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 font-serif text-xl font-semibold text-navy">风险评估</h2>
          <div className="space-y-4">
            {data.risks.map((risk, i) => (
              <RiskCard key={i} level={risk.level} description={risk.description} mitigation={risk.mitigation} />
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 font-serif text-xl font-semibold text-navy">行动建议</h2>
          <Card>
            <ol className="space-y-3">
              {data.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-navy/70">{s}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 font-serif text-xl font-semibold text-navy">法律依据</h2>
          <div className="space-y-3">
            {data.legalBasis.map((item, i) => (
              <div key={i} className="rounded-lg border-l-4 border-gold bg-warm px-4 py-3">
                <p className="text-sm font-medium text-navy">
                  《{item.law}》第{item.article}条
                </p>
                <p className="mt-1 text-sm italic leading-relaxed text-navy/50">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Button size="lg" onClick={() => navigate(id && id !== 'guest' ? `/documents/${id}` : '/documents')}>
            <FileText className="mr-2 h-5 w-5" />
            生成法律文书
            <ChevronRight className="ml-1 h-5 w-5" />
          </Button>
        </div>
      </div>
    </Layout>
  )
}
