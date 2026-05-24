import { useNavigate } from 'react-router-dom'
import { ChevronDown, Scale, FileText, Map, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'
import Layout from '@/components/layout/Layout'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

const features = [
  {
    icon: Scale,
    title: '智能案件评估',
    description: '输入案件信息，AI 自动分析胜诉概率、计算赔偿金额，帮你评估维权价值',
    link: '/assessment',
  },
  {
    icon: Shield,
    title: '风险评估预警',
    description: '多维度识别案件潜在风险，提供专业应对建议，让你提前做好准备',
    link: '/assessment',
  },
  {
    icon: FileText,
    title: '法律文书生成',
    description: '一键生成仲裁申请书、证据清单等专业法律文书，省时又省力',
    link: '/documents',
  },
  {
    icon: Map,
    title: '流程导航指引',
    description: '劳动仲裁全流程导航，每一步都有详细指引，不懂法律也能轻松维权',
    link: '/process',
  },
]

const stats = [
  { value: '95%+', label: '评估准确率' },
  { value: '10,000+', label: '服务用户' },
  { value: '50+', label: '法律知识库' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <Layout>
      <div className="-mt-16">
        <section className="relative flex min-h-screen flex-col items-center justify-center bg-navy px-4 text-center overflow-hidden">
          <div
            className="pointer-events-none absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full opacity-20"
            style={{
              background: 'radial-gradient(circle, rgba(201, 169, 110, 0.6) 0%, transparent 70%)',
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full opacity-15"
            style={{
              background: 'radial-gradient(circle, rgba(120, 140, 200, 0.6) 0%, transparent 70%)',
            }}
          />

          <h1 className="animate-fade-in font-serif text-4xl font-bold text-gold sm:text-5xl md:text-6xl lg:text-7xl">
            让每一次维权
            <br />
            都有据可依
          </h1>

          <p className="mt-6 max-w-2xl animate-fade-in text-base text-white/70 sm:text-lg">
            AI 驱动的劳动仲裁智能助手，帮你评估胜率、计算赔偿、生成文书
          </p>

          <div className="mt-10 animate-fade-in">
            <Button size="lg" onClick={() => navigate('/assessment')}>
              免费评估我的案件
            </Button>
          </div>

          <div className="absolute bottom-8 animate-bounce">
            <ChevronDown className="h-8 w-8 text-gold/50" />
          </div>
        </section>

        <section className="bg-warm px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-4 text-center font-serif text-3xl font-bold text-navy sm:text-4xl">
              四大核心能力
            </h2>
            <p className="mb-12 text-center text-navy/50">
              全方位覆盖劳动仲裁的每一个环节
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  hover
                  className="cursor-pointer text-center"
                  onClick={() => navigate(feature.link)}
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gold/10">
                    <feature.icon className="h-7 w-7 text-gold" />
                  </div>
                  <h3 className="mb-2 font-serif text-lg font-semibold text-navy">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-navy/60">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-navy px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <div className="grid grid-cols-3 gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-serif text-4xl font-bold text-gold sm:text-5xl">
                    {stat.value}
                  </div>
                  <div className="mt-2 text-sm text-white/50">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}
