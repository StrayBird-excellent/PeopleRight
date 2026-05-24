import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StepIndicatorProps {
  steps: string[]
  currentStep: number
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-0">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep
        const isCurrent = index === currentStep
        const isFuture = index > currentStep

        return (
          <div key={index} className="flex items-center">
            {index > 0 && (
              <div
                className={cn(
                  'h-0.5 w-8 sm:w-16 transition-colors duration-300',
                  isCompleted || isCurrent ? 'bg-gold' : 'bg-gray-200'
                )}
              />
            )}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300',
                  isCompleted && 'bg-gold text-white shadow-md shadow-gold/20',
                  isCurrent && 'border-2 border-gold bg-warm text-gold shadow-md shadow-gold/10',
                  isFuture && 'border-2 border-gray-200 bg-white text-gray-300'
                )}
              >
                {isCompleted ? <Check className="h-5 w-5" /> : index + 1}
              </div>
              <span
                className={cn(
                  'mt-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-300',
                  isCompleted && 'text-gold',
                  isCurrent && 'text-navy',
                  isFuture && 'text-gray-400'
                )}
              >
                {step}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
