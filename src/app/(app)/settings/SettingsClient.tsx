'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User, Target, Droplets, LogOut } from 'lucide-react'
import type { Profile } from '@/types/database'

interface Props {
  userId: string
  profile: Profile | null
  email: string
}

export default function SettingsClient({ userId, profile, email }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [name, setName] = useState(profile?.name ?? 'Toby')
  const [calorieGoal, setCalorieGoal] = useState(String(profile?.calorie_goal ?? 2500))
  const [proteinGoal, setProteinGoal] = useState(String(profile?.protein_goal ?? 180))
  const [carbsGoal, setCarbsGoal] = useState(String(profile?.carbs_goal ?? 300))
  const [fatGoal, setFatGoal] = useState(String(profile?.fat_goal ?? 80))
  const [waterGoal, setWaterGoal] = useState(String(profile?.water_goal ?? 2500))

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    const payload = {
      name,
      calorie_goal: parseInt(calorieGoal) || 2500,
      protein_goal: parseInt(proteinGoal) || 180,
      carbs_goal: parseInt(carbsGoal) || 300,
      fat_goal: parseInt(fatGoal) || 80,
      water_goal: parseInt(waterGoal) || 2500,
    }

    if (profile) {
      await supabase.from('profiles').update(payload).eq('id', userId)
    } else {
      await supabase.from('profiles').insert({ id: userId, ...payload })
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-white/30 mt-0.5">Manage your preferences</p>
      </div>

      {/* Profile */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User size={15} className="text-amber-400" />
          <h2 className="section-title">Profile</h2>
        </div>

        <div>
          <label className="label block mb-2">Your name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Toby"
            className="input-field max-w-xs"
          />
          <p className="text-xs text-white/25 mt-1.5">Used in your dashboard greeting</p>
        </div>

        <div>
          <label className="label block mb-2">Email</label>
          <p className="text-sm text-white/40">{email}</p>
        </div>
      </div>

      {/* Nutrition goals */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Target size={15} className="text-amber-400" />
          <h2 className="section-title">Nutrition goals</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label block mb-2">Daily calories (kcal)</label>
            <input type="number" value={calorieGoal} onChange={e => setCalorieGoal(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label block mb-2">Protein (g)</label>
            <input type="number" value={proteinGoal} onChange={e => setProteinGoal(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label block mb-2">Carbohydrates (g)</label>
            <input type="number" value={carbsGoal} onChange={e => setCarbsGoal(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label block mb-2">Fat (g)</label>
            <input type="number" value={fatGoal} onChange={e => setFatGoal(e.target.value)} className="input-field" />
          </div>
        </div>
      </div>

      {/* Water goal */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Droplets size={15} className="text-amber-400" />
          <h2 className="section-title">Water goal</h2>
        </div>

        <div>
          <label className="label block mb-2">Daily water goal (ml)</label>
          <input type="number" step="250" value={waterGoal} onChange={e => setWaterGoal(e.target.value)} className="input-field max-w-xs" />
          <p className="text-xs text-white/25 mt-1.5">
            {waterGoal ? `${(parseInt(waterGoal) / 1000).toFixed(1)}L — ${Math.ceil(parseInt(waterGoal) / 250)} glasses` : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 sm:flex-none">
          {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save changes'}
        </button>

        <button
          onClick={handleSignOut}
          className="btn-secondary flex items-center justify-center gap-2 text-white/50 hover:text-white/80"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>
  )
}
