'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Droplets, Flame, Moon, Heart, Activity, Scale, Zap } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import MetricChart from '@/components/charts/MetricChart'
import RatingInput from '@/components/ui/RatingInput'
import { calcSleepHours, cn } from '@/lib/utils'
import type { HealthLog } from '@/types/database'
import { subDays, format } from 'date-fns'

type DayRange = 7 | 30 | 90

interface Props {
  userId: string
  profile: { water_goal: number } | null
  todayLog: HealthLog | null
  history: HealthLog[]
  streak: number
  todayStr: string
}

function filterByDays(history: HealthLog[], days: DayRange): HealthLog[] {
  const cutoff = format(subDays(new Date(), days), 'yyyy-MM-dd')
  return history.filter(h => h.date >= cutoff)
}

export default function HealthClient({ userId, profile, todayLog, history, streak, todayStr }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [range, setRange] = useState<DayRange>(30)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const waterGoal = profile?.water_goal ?? 2500

  // Form state
  const [weightKg, setWeightKg] = useState(todayLog?.weight_kg?.toString() ?? '')
  const [waterMl, setWaterMl] = useState(todayLog?.water_ml ?? 0)
  const [bedtime, setBedtime] = useState(todayLog?.sleep_bedtime ?? '')
  const [waketime, setWaketime] = useState(todayLog?.sleep_waketime ?? '')
  const [sleepQuality, setSleepQuality] = useState<number>(todayLog?.sleep_quality ?? 0)
  const [whoopRecovery, setWhoopRecovery] = useState(todayLog?.whoop_recovery?.toString() ?? '')
  const [whoopHrv, setWhoopHrv] = useState(todayLog?.whoop_hrv?.toString() ?? '')
  const [whoopRhr, setWhoopRhr] = useState(todayLog?.whoop_rhr?.toString() ?? '')
  const [whoopStrain, setWhoopStrain] = useState(todayLog?.whoop_strain?.toString() ?? '')
  const [mood, setMood] = useState<number>(todayLog?.mood ?? 0)
  const [energy, setEnergy] = useState<number>(todayLog?.energy ?? 0)

  const sleepHours = bedtime && waketime ? calcSleepHours(bedtime, waketime) : null

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    const payload = {
      user_id: userId,
      date: todayStr,
      weight_kg: weightKg ? parseFloat(weightKg) : null,
      water_ml: waterMl,
      sleep_bedtime: bedtime || null,
      sleep_waketime: waketime || null,
      sleep_hours: sleepHours,
      sleep_quality: sleepQuality || null,
      whoop_recovery: whoopRecovery ? parseInt(whoopRecovery) : null,
      whoop_hrv: whoopHrv ? parseFloat(whoopHrv) : null,
      whoop_rhr: whoopRhr ? parseInt(whoopRhr) : null,
      whoop_strain: whoopStrain ? parseFloat(whoopStrain) : null,
      mood: mood || null,
      energy: energy || null,
    }

    if (todayLog) {
      await supabase.from('health_logs').update(payload).eq('id', todayLog.id)
    } else {
      await supabase.from('health_logs').insert(payload)
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2000)
    startTransition(() => router.refresh())
  }

  const visible = filterByDays(history, range)
  const toChart = (key: keyof HealthLog) =>
    visible.map(h => ({ date: h.date, value: h[key] as number | null }))

  const waterGlasses = Math.floor(waterMl / 250)
  const targetGlasses = Math.ceil(waterGoal / 250)

  const addGlass = () => setWaterMl(w => w + 250)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Health & Body</h1>
          <p className="text-sm text-white/30 mt-0.5">Daily check-in</p>
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-1.5 badge-amber">
            <Flame size={12} />
            <span>{streak} day streak</span>
          </div>
        )}
      </div>

      {/* Today's log form */}
      <div className="card space-y-6">
        <h2 className="section-title">Today's check-in</h2>

        {/* Weight */}
        <div>
          <label className="label block mb-2 flex items-center gap-1.5">
            <Scale size={12} /> Weight (kg)
          </label>
          <input
            type="number"
            step="0.1"
            value={weightKg}
            onChange={e => setWeightKg(e.target.value)}
            placeholder="e.g. 82.5"
            className="input-field max-w-xs"
          />
        </div>

        {/* Water */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="label flex items-center gap-1.5">
              <Droplets size={12} /> Water intake
            </label>
            <span className="text-sm font-medium text-white/60">{(waterMl / 1000).toFixed(2)}L / {(waterGoal / 1000).toFixed(1)}L</span>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {Array.from({ length: targetGlasses }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setWaterMl((i + 1) * 250)}
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-100',
                  i < waterGlasses
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-white/[0.04] text-white/20 border border-white/[0.06]'
                )}
                title={`${(i + 1) * 250}ml`}
              >
                <Droplets size={14} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={addGlass} className="btn-secondary text-xs py-1.5">
              + 250ml
            </button>
            <button type="button" onClick={() => setWaterMl(0)} className="btn-ghost text-xs py-1.5 text-white/30">
              Reset
            </button>
          </div>
        </div>

        {/* Sleep */}
        <div>
          <label className="label block mb-3 flex items-center gap-1.5">
            <Moon size={12} /> Sleep
          </label>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <p className="text-xs text-white/40 mb-1.5">Bedtime</p>
              <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)} className="input-field" />
            </div>
            <div>
              <p className="text-xs text-white/40 mb-1.5">Wake time</p>
              <input type="time" value={waketime} onChange={e => setWaketime(e.target.value)} className="input-field" />
            </div>
          </div>
          {sleepHours && (
            <p className="text-sm text-white/60 mb-3">
              Sleep duration: <span className="text-white font-medium">{sleepHours}h</span>
            </p>
          )}
          <RatingInput label="Sleep quality" value={sleepQuality} onChange={setSleepQuality} />
        </div>

        {/* Whoop */}
        <div>
          <label className="label block mb-3 flex items-center gap-1.5">
            <Activity size={12} /> Whoop metrics
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-white/40 mb-1.5">Recovery (%)</p>
              <input type="number" min="0" max="100" value={whoopRecovery} onChange={e => setWhoopRecovery(e.target.value)} placeholder="e.g. 78" className="input-field" />
            </div>
            <div>
              <p className="text-xs text-white/40 mb-1.5">HRV (ms)</p>
              <input type="number" value={whoopHrv} onChange={e => setWhoopHrv(e.target.value)} placeholder="e.g. 65" className="input-field" />
            </div>
            <div>
              <p className="text-xs text-white/40 mb-1.5">Resting HR (bpm)</p>
              <input type="number" value={whoopRhr} onChange={e => setWhoopRhr(e.target.value)} placeholder="e.g. 52" className="input-field" />
            </div>
            <div>
              <p className="text-xs text-white/40 mb-1.5">Strain score</p>
              <input type="number" step="0.1" value={whoopStrain} onChange={e => setWhoopStrain(e.target.value)} placeholder="e.g. 13.5" className="input-field" />
            </div>
          </div>
        </div>

        {/* Mood & energy */}
        <div className="grid sm:grid-cols-2 gap-5">
          <RatingInput label="Mood" value={mood} onChange={setMood} />
          <RatingInput label="Energy" value={energy} onChange={setEnergy} />
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full sm:w-auto">
          {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save check-in'}
        </button>
      </div>

      {/* Charts */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">Trends</h2>
          <div className="flex gap-1 bg-white/[0.04] rounded-lg p-0.5">
            {([7, 30, 90] as DayRange[]).map(d => (
              <button
                key={d}
                onClick={() => setRange(d)}
                className={cn('px-3 py-1 rounded-md text-xs transition-all duration-150', range === d ? 'tab-active' : 'tab-inactive')}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <p className="text-xs text-white/40 mb-3 flex items-center gap-1.5"><Scale size={11} /> Weight (kg)</p>
            <MetricChart data={toChart('weight_kg')} unit="kg" yDomain={['auto', 'auto']} />
          </div>
          <div className="divider" />
          <div>
            <p className="text-xs text-white/40 mb-3 flex items-center gap-1.5"><Moon size={11} /> Sleep (hours)</p>
            <MetricChart data={toChart('sleep_hours')} unit="h" color="#818cf8" yDomain={[0, 12]} />
          </div>
          <div className="divider" />
          <div>
            <p className="text-xs text-white/40 mb-3 flex items-center gap-1.5"><Heart size={11} /> HRV (ms)</p>
            <MetricChart data={toChart('whoop_hrv')} unit="ms" color="#34d399" yDomain={['auto', 'auto']} />
          </div>
          <div className="divider" />
          <div>
            <p className="text-xs text-white/40 mb-3 flex items-center gap-1.5"><Zap size={11} /> Mood</p>
            <MetricChart data={toChart('mood')} color="#fb923c" yDomain={[0, 10]} />
          </div>
        </div>
      </div>
    </div>
  )
}
