import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface RingChartProps {
  percentage: number
  size?: number
}

export default function RingChart({ percentage, size = 160 }: RingChartProps) {
  const [animatedOffset, setAnimatedOffset] = useState(0)
  const strokeWidth = size * 0.08
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const targetOffset = circumference - (percentage / 100) * circumference

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedOffset(targetOffset)
    }, 100)
    return () => clearTimeout(timer)
  }, [targetOffset])

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e8e4df"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#c9a96e"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animatedOffset}
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-serif font-bold text-gold', size >= 160 ? 'text-3xl' : 'text-xl')}>
          {percentage}
        </span>
        <span className="text-xs text-navy/50">分</span>
      </div>
    </div>
  )
}
