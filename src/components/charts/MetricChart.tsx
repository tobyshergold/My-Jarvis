'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'
import { format, parseISO } from 'date-fns'

interface DataPoint {
  date: string
  value: number | null
}

interface MetricChartProps {
  data: DataPoint[]
  color?: string
  unit?: string
  goal?: number
  yDomain?: [number | 'auto', number | 'auto']
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label, unit }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#1a2740] border border-white/10 rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-white/40 mb-1">{label}</p>
      <p className="text-white font-semibold">
        {payload[0].value} {unit}
      </p>
    </div>
  )
}

export default function MetricChart({
  data,
  color = '#f59e0b',
  unit = '',
  goal,
  yDomain,
}: MetricChartProps) {
  const formatted = data
    .filter(d => d.value !== null)
    .map(d => ({
      date: format(parseISO(d.date), 'MMM d'),
      value: d.value,
    }))

  if (!formatted.length) {
    return (
      <div className="flex items-center justify-center h-32 text-sm text-white/20">
        No data yet
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={formatted} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          domain={yDomain}
        />
        <Tooltip
          content={<CustomTooltip unit={unit} />}
          cursor={{ stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1 }}
        />
        {goal && (
          <ReferenceLine
            y={goal}
            stroke="rgba(255,255,255,0.15)"
            strokeDasharray="4 4"
          />
        )}
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: '#050d1a', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
