import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max: number
  label?: string
  showValues?: boolean
  color?: 'amber' | 'emerald' | 'blue' | 'rose'
  size?: 'sm' | 'md'
  className?: string
}

const colorMap = {
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  blue: 'bg-blue-500',
  rose: 'bg-rose-500',
}

export default function ProgressBar({
  value,
  max,
  label,
  showValues = true,
  color = 'amber',
  size = 'md',
  className,
}: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  const over = value > max

  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || showValues) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-sm text-white/60">{label}</span>}
          {showValues && (
            <span className={cn('text-xs font-medium', over ? 'text-amber-400' : 'text-white/40')}>
              {value.toLocaleString()} / {max.toLocaleString()}
            </span>
          )}
        </div>
      )}
      <div className={cn('progress-bar', size === 'sm' ? 'h-1' : 'h-1.5')}>
        <div
          className={cn(
            'progress-fill',
            over ? 'bg-amber-400' : colorMap[color],
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
