import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: LucideIcon
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  accent?: boolean
  className?: string
}

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  trendValue,
  accent,
  className,
}: StatCardProps) {
  return (
    <div className={cn(
      'card group',
      accent && 'border-amber-500/20 bg-amber-500/[0.03]',
      className
    )}>
      <div className="flex items-start justify-between mb-3">
        <span className="label">{label}</span>
        {Icon && (
          <div className={cn(
            'w-7 h-7 rounded-lg flex items-center justify-center',
            accent ? 'bg-amber-500/15' : 'bg-white/[0.05]'
          )}>
            <Icon size={14} className={accent ? 'text-amber-400' : 'text-white/40'} />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={cn('text-2xl font-bold tracking-tight', accent ? 'text-amber-400' : 'text-white')}>
          {value}
        </span>
        {unit && <span className="text-sm text-white/30">{unit}</span>}
      </div>
      {trendValue && (
        <p className="text-xs text-white/30 mt-1">{trendValue}</p>
      )}
    </div>
  )
}
