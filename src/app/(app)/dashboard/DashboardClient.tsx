'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Heart, Dumbbell, UtensilsCrossed, BookOpen, Droplets, Moon, Zap, Quote, ChevronRight, Plus, Activity } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import RatingInput from '@/components/ui/RatingInput'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'
import type { Profile, HealthLog, JournalEntry, Workout } from '@/types/database'

interface Props {
  greeting: string
  quote: { text: string; author: string }
  profile: Profile | null
  todayHealth: HealthLog | null
  todayJournal: JournalEntry | null
  totalCalories: number
  todayWorkout: Workout | null
  userId: string
  todayStr: string
}

export default function DashboardClient({
  greeting, quote, profile, todayHealth, todayJournal, totalCalories, todayWorkout, userId, todayStr
}: Props) {
  const router = useRouter()
  const [quickLogOpen, setQuickLogOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [weight, setWeight] = useState(todayHealth?.weight_kg?.toString() ?? '')
  const [mood, setMood] = useState<number>(todayHealth?.mood ?? 0)
  const [energy, setEnergy] = useState<number>(todayHealth?.energy ?? 0)
  const [water, setWater] = useState(todayHealth?.water_ml ?? 0)

  const waterGoal = profile?.water_goal ?? 2500
  const calorieGoal = profile?.calorie_goal ?? 2500

  const handleQuickSave = async () => {
    setSaving(true)
    const supabase = createClient()
    const payload = {
      user_id: userId,
      date: todayStr,
      ...(weight ? { weight_kg: parseFloat(weight) } : {}),
      ...(mood ? { mood } : {}),
      ...(energy ? { energy } : {}),
      water_ml: water,
    }

    if (todayHealth) {
      await supabase.from('health_logs').update(payload).eq('id', todayHealth.id)
    } else {
      await supabase.from('health_logs').insert(payload)
    }

    setSaving(false)
    setQuickLogOpen(false)
    router.refresh()
  }

  const addWater = async () => {
    const newWater = water + 250
    setWater(newWater)
    const supabase = createClient()
    if (todayHealth) {
      await supabase.from('health_logs').update({ water_ml: newWater }).eq('id', todayHealth.id)
    } else {
      await supabase.from('health_logs').insert({ user_id: userId, date: todayStr, water_ml: newWater })
    }
    router.refresh()
  }

  const modules = [
    {
      href: '/health',
      icon: Heart,
      label: 'Health',
      desc: todayHealth ? `Weight: ${todayHealth.weight_kg ?? '—'}kg · Sleep: ${todayHealth.sleep_hours ?? '—'}h` : 'Log your daily check-in',
      done: !!todayHealth,
      color: 'rose',
    },
    {
      href: '/gym',
      icon: Dumbbell,
      label: 'Gym',
      desc: todayWorkout ? `${todayWorkout.type} session logged` : 'No workout logged today',
      done: !!todayWorkout,
      color: 'blue',
    },
    {
      href: '/nutrition',
      icon: UtensilsCrossed,
      label: 'Nutrition',
      desc: totalCalories > 0 ? `${totalCalories} / ${calorieGoal} kcal` : 'No meals logged yet',
      done: totalCalories > 0,
      color: 'emerald',
    },
    {
      href: '/journal',
      icon: BookOpen,
      label: 'Journal',
      desc: todayJournal ? 'Entry written today' : 'Write today\'s entry',
      done: !!todayJournal?.grateful,
      color: 'purple',
    },
  ]

  const colorMap: Record<string, string> = {
    rose: 'text-rose-400 bg-rose-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{greeting}</h1>
        <p className="text-sm text-white/30 mt-0.5">Here's your overview for today</p>
      </div>

      {/* Quote */}
      <div className="card border-amber-500/10 bg-amber-500/[0.03]">
        <div className="flex gap-3">
          <Quote size={16} className="text-amber-500/40 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-white/70 italic leading-relaxed">&quot;{quote.text}&quot;</p>
            <p className="text-xs text-white/30 mt-2">— {quote.author}</p>
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Water */}
        <button
          onClick={addWater}
          className="card text-left group hover:border-blue-500/20 hover:bg-blue-500/[0.03] transition-all duration-200 active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="label">Water</span>
            <Droplets size={14} className="text-blue-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-white">{(water / 1000).toFixed(1)}</span>
            <span className="text-xs text-white/30">L</span>
          </div>
          <div className="progress-bar mt-2">
            <div className="progress-fill bg-blue-500" style={{ width: `${Math.min((water / waterGoal) * 100, 100)}%` }} />
          </div>
          <p className="text-[10px] text-white/25 mt-1.5">Tap to +250ml</p>
        </button>

        {/* Mood */}
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="label">Mood</span>
            <span className="text-base">😊</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-white">{todayHealth?.mood ?? '—'}</span>
            <span className="text-xs text-white/30">/10</span>
          </div>
        </div>

        {/* Energy */}
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="label">Energy</span>
            <Zap size={14} className="text-amber-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-white">{todayHealth?.energy ?? '—'}</span>
            <span className="text-xs text-white/30">/10</span>
          </div>
        </div>

        {/* Calories */}
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <span className="label">Calories</span>
            <Activity size={14} className="text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-white">{totalCalories > 0 ? totalCalories.toLocaleString() : '—'}</span>
            {totalCalories > 0 && <span className="text-xs text-white/30">kcal</span>}
          </div>
        </div>
      </div>

      {/* Whoop row */}
      {todayHealth && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="card">
            <p className="label mb-2">Recovery</p>
            <p className="text-xl font-bold text-white">{todayHealth.whoop_recovery ?? '—'}<span className="text-sm text-white/30 ml-1">%</span></p>
          </div>
          <div className="card">
            <p className="label mb-2">HRV</p>
            <p className="text-xl font-bold text-white">{todayHealth.whoop_hrv ?? '—'}<span className="text-sm text-white/30 ml-1">ms</span></p>
          </div>
          <div className="card">
            <p className="label mb-2">Resting HR</p>
            <p className="text-xl font-bold text-white">{todayHealth.whoop_rhr ?? '—'}<span className="text-sm text-white/30 ml-1">bpm</span></p>
          </div>
          <div className="card">
            <p className="label mb-2">Sleep</p>
            <p className="text-xl font-bold text-white">{todayHealth.sleep_hours ?? '—'}<span className="text-sm text-white/30 ml-1">h</span></p>
          </div>
        </div>
      )}

      {/* Module cards */}
      <div>
        <h2 className="section-title mb-3">Today's modules</h2>
        <div className="space-y-2">
          {modules.map(({ href, icon: Icon, label, desc, done, color }) => (
            <Link key={href} href={href} className="flex items-center gap-4 card-hover group">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', colorMap[color])}>
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-white/80">{label}</p>
                  {done && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-white/35 truncate mt-0.5">{desc}</p>
              </div>
              <ChevronRight size={14} className="text-white/20 group-hover:text-white/40 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Quick log FAB */}
      <button
        onClick={() => setQuickLogOpen(true)}
        className="fixed bottom-24 right-5 md:bottom-8 md:right-8 w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#050d1a] shadow-lg shadow-amber-500/25 flex items-center justify-center transition-all duration-200 active:scale-95 z-40"
      >
        <Plus size={22} strokeWidth={2.5} />
      </button>

      {/* Quick log modal */}
      <Modal open={quickLogOpen} onClose={() => setQuickLogOpen(false)} title="Quick log">
        <div className="space-y-5">
          <div>
            <label className="label block mb-2">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={e => setWeight(e.target.value)}
              placeholder="e.g. 82.5"
              className="input-field"
            />
          </div>
          <RatingInput label="Mood" value={mood} onChange={setMood} />
          <RatingInput label="Energy" value={energy} onChange={setEnergy} />
          <div>
            <label className="label block mb-2">Water (ml)</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                step="250"
                value={water}
                onChange={e => setWater(Number(e.target.value))}
                className="input-field"
              />
              <button
                type="button"
                onClick={() => setWater(w => w + 250)}
                className="btn-secondary shrink-0"
              >
                +250ml
              </button>
            </div>
          </div>
          <button onClick={handleQuickSave} disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
