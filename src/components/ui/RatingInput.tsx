'use client'

import { cn } from '@/lib/utils'

interface RatingInputProps {
  value: number | null
  onChange: (v: number) => void
  max?: number
  label?: string
}

export default function RatingInput({ value, onChange, max = 10, label }: RatingInputProps) {
  return (
    <div>
      {label && <label className="label block mb-2">{label}</label>}
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: max }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              'w-8 h-8 rounded-lg text-sm font-medium transition-all duration-100',
              value === n
                ? 'bg-amber-500 text-[#050d1a]'
                : 'bg-white/[0.05] text-white/40 hover:bg-white/10 hover:text-white/70'
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}
