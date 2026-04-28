'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import ProgressBar from '@/components/ui/ProgressBar'
import type { NutritionLog } from '@/types/database'

interface Goals {
  calorie_goal: number
  protein_goal: number
  carbs_goal: number
  fat_goal: number
}

interface Props {
  userId: string
  profile: Goals | null
  meals: NutritionLog[]
  todayStr: string
}

const defaultGoals: Goals = {
  calorie_goal: 2500,
  protein_goal: 180,
  carbs_goal: 300,
  fat_goal: 80,
}

export default function NutritionClient({ userId, profile, meals: initialMeals, todayStr }: Props) {
  const router = useRouter()
  const [meals, setMeals] = useState(initialMeals)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const goals = profile ?? defaultGoals

  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + Number(m.protein_g),
      carbs: acc.carbs + Number(m.carbs_g),
      fat: acc.fat + Number(m.fat_g),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  const resetForm = () => {
    setMealName(''); setCalories(''); setProtein(''); setCarbs(''); setFat('')
  }

  const handleAdd = async () => {
    if (!mealName || !calories) return
    setSaving(true)
    const supabase = createClient()
    const { data } = await supabase.from('nutrition_logs').insert({
      user_id: userId,
      date: todayStr,
      meal_name: mealName,
      calories: parseInt(calories),
      protein_g: parseFloat(protein) || 0,
      carbs_g: parseFloat(carbs) || 0,
      fat_g: parseFloat(fat) || 0,
    }).select().single()

    if (data) setMeals(m => [...m, data])
    setSaving(false)
    setModalOpen(false)
    resetForm()
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    await supabase.from('nutrition_logs').delete().eq('id', id)
    setMeals(m => m.filter(ml => ml.id !== id))
    router.refresh()
  }

  const macroCalories = (protein: number, carbs: number, fat: number) =>
    protein * 4 + carbs * 4 + fat * 9

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Nutrition</h1>
          <p className="text-sm text-white/30 mt-0.5">Today's food log</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-1.5">
          <Plus size={15} /> Log meal
        </button>
      </div>

      {/* Daily totals */}
      <div className="card space-y-4">
        <h2 className="section-title">Daily totals</h2>

        <ProgressBar
          value={totals.calories}
          max={goals.calorie_goal}
          label="Calories (kcal)"
          color="amber"
        />
        <ProgressBar
          value={Math.round(totals.protein)}
          max={goals.protein_goal}
          label="Protein (g)"
          color="emerald"
        />
        <ProgressBar
          value={Math.round(totals.carbs)}
          max={goals.carbs_goal}
          label="Carbs (g)"
          color="blue"
        />
        <ProgressBar
          value={Math.round(totals.fat)}
          max={goals.fat_goal}
          label="Fat (g)"
          color="rose"
        />
      </div>

      {/* Macro summary grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card text-center">
          <p className="label mb-1">Calories</p>
          <p className="text-xl font-bold text-white">{totals.calories.toLocaleString()}</p>
          <p className="text-xs text-white/25">/ {goals.calorie_goal.toLocaleString()}</p>
        </div>
        <div className="card text-center">
          <p className="label mb-1 text-emerald-400/60">Protein</p>
          <p className="text-xl font-bold text-white">{Math.round(totals.protein)}g</p>
          <p className="text-xs text-white/25">/ {goals.protein_goal}g</p>
        </div>
        <div className="card text-center">
          <p className="label mb-1 text-blue-400/60">Carbs</p>
          <p className="text-xl font-bold text-white">{Math.round(totals.carbs)}g</p>
          <p className="text-xs text-white/25">/ {goals.carbs_goal}g</p>
        </div>
        <div className="card text-center">
          <p className="label mb-1 text-rose-400/60">Fat</p>
          <p className="text-xl font-bold text-white">{Math.round(totals.fat)}g</p>
          <p className="text-xs text-white/25">/ {goals.fat_goal}g</p>
        </div>
      </div>

      {/* Meals list */}
      <div>
        <h2 className="section-title mb-3">Meals</h2>
        <div className="space-y-2">
          {meals.map(meal => (
            <div key={meal.id} className="card-hover flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                <UtensilsCrossed size={14} className="text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white/80 truncate">{meal.meal_name}</p>
                <p className="text-xs text-white/30 mt-0.5">
                  {meal.calories} kcal · P: {meal.protein_g}g · C: {meal.carbs_g}g · F: {meal.fat_g}g
                </p>
              </div>
              <button
                onClick={() => handleDelete(meal.id)}
                className="p-1.5 hover:bg-red-500/10 rounded-lg text-white/20 hover:text-red-400 transition-colors shrink-0"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}

          {meals.length === 0 && (
            <div className="text-center py-10 text-white/20 text-sm">
              No meals logged today. Add your first meal!
            </div>
          )}
        </div>
      </div>

      {/* Add meal modal */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); resetForm() }} title="Log meal">
        <div className="space-y-4">
          <div>
            <label className="label block mb-2">Meal name</label>
            <input
              type="text"
              value={mealName}
              onChange={e => setMealName(e.target.value)}
              placeholder="e.g. Chicken rice bowl"
              className="input-field"
              autoFocus
            />
          </div>
          <div>
            <label className="label block mb-2">Calories (kcal)</label>
            <input
              type="number"
              value={calories}
              onChange={e => setCalories(e.target.value)}
              placeholder="e.g. 580"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label block mb-2">Protein (g)</label>
              <input type="number" step="0.1" value={protein} onChange={e => setProtein(e.target.value)} placeholder="0" className="input-field" />
            </div>
            <div>
              <label className="label block mb-2">Carbs (g)</label>
              <input type="number" step="0.1" value={carbs} onChange={e => setCarbs(e.target.value)} placeholder="0" className="input-field" />
            </div>
            <div>
              <label className="label block mb-2">Fat (g)</label>
              <input type="number" step="0.1" value={fat} onChange={e => setFat(e.target.value)} placeholder="0" className="input-field" />
            </div>
          </div>

          {calories && (protein || carbs || fat) && (
            <p className="text-xs text-white/30">
              Macro calories: {macroCalories(
                parseFloat(protein) || 0,
                parseFloat(carbs) || 0,
                parseFloat(fat) || 0
              )} kcal
            </p>
          )}

          <button onClick={handleAdd} disabled={saving || !mealName || !calories} className="btn-primary w-full">
            {saving ? 'Adding…' : 'Add meal'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
