import { cn } from '@/lib/utils'
import { AlertTriangle, AlertCircle, Info } from 'lucide-react'

interface RiskCardProps {
  level: 'high' | 'medium' | 'low'
  description: string
  mitigation: string
}

const levelConfig = {
  high: {
    barColor: 'bg-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: AlertTriangle,
    iconColor: 'text-red-500',
    label: '高风险',
    labelColor: 'text-red-600',
  },
  medium: {
    barColor: 'bg-yellow-500',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    icon: AlertCircle,
    iconColor: 'text-yellow-500',
    label: '中风险',
    labelColor: 'text-yellow-600',
  },
  low: {
    barColor: 'bg-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: Info,
    iconColor: 'text-green-500',
    label: '低风险',
    labelColor: 'text-green-600',
  },
}

export default function RiskCard({ level, description, mitigation }: RiskCardProps) {
  const config = levelConfig[level]
  const Icon = config.icon

  return (
    <div className={cn('flex rounded-xl border overflow-hidden', config.borderColor, config.bgColor)}>
      <div className={cn('w-1.5 shrink-0', config.barColor)} />
      <div className="flex-1 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Icon className={cn('h-5 w-5', config.iconColor)} />
          <span className={cn('text-sm font-semibold', config.labelColor)}>
            {config.label}
          </span>
        </div>
        <p className="mb-3 text-sm leading-relaxed text-navy/70">{description}</p>
        <div className="rounded-lg bg-white/60 p-3">
          <p className="text-xs font-medium text-navy/50 mb-1">应对建议</p>
          <p className="text-sm leading-relaxed text-navy/80">{mitigation}</p>
        </div>
      </div>
    </div>
  )
}
