import { ReactNode, HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  className?: string
  children: ReactNode
  hover?: boolean
}

export default function Card({ className, children, hover = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl bg-white p-6 shadow-md shadow-navy/5',
        'transition-all duration-300',
        hover && 'hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
