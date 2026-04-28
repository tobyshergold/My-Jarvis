'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trophy, Dumbbell, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Modal from '@/components/ui/Modal'
import { cn, formatDate } from '@/lib/utils'
import { format, parseISO } from 'date-fns'
import type { Workout, Exercise, ExerciseSet } from '@/types/database'

const WORKOUT_TYPES = ['Push', 'Pull', 'Legs', 'Cardio', 'Other'] as const

interface ExerciseForm {
  name: string
  sets: ExerciseSet[]
}

interface Props {
  userId: string
  workouts: Workout[]
  exercises: Exercise[]
  weekWorkouts: Workout[]
  todayStr: string
}

function getExerciseSets(ex: Exercise): ExerciseSet[] {
  return (ex.sets as unknown as ExerciseSet[]) ?? []
}

function isPB(exercises: Exercise[], exerciseName: string, weight: number): boolean {
  const allSets = exercises
    .filter(e => e.name.toLowerCase() === exerciseName.toLowerCase())
    .flatMap(e => getExerciseSets(e))
  const prevMax = Math.max(...allSets.map(s => s.weight_kg), 0)
  return weight > prevMax
}

export default function GymClient({ userId, workouts, exercises, weekWorkouts, todayStr }: Props) {
  const router = useRouter()
  const [modalOpen, setModalOpen] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [date, setDate] = useState(todayStr)
  const [type, setType] = useState<string>('Push')
  const [notes, setNotes] = useState('')
  const [exForms, setExForms] = useState<ExerciseForm[]>([
    { name: '', sets: [{ reps: 0, weight_kg: 0 }] }
  ])

  const addExercise = () => setExForms(f => [...f, { name: '', sets: [{ reps: 0, weight_kg: 0 }] }])

  const addSet = (i: number) =>
    setExForms(f => f.map((ex, idx) => idx === i ? { ...ex, sets: [...ex.sets, { reps: 0, weight_kg: 0 }] } : ex))

  const removeSet = (ei: number, si: number) =>
    setExForms(f => f.map((ex, idx) => idx === ei ? { ...ex, sets: ex.sets.filter((_, s) => s !== si) } : ex))

  const updateSet = (ei: number, si: number, field: keyof ExerciseSet, val: number) =>
    setExForms(f => f.map((ex, idx) => idx === ei ? {
      ...ex,
      sets: ex.sets.map((s, sidx) => sidx === si ? { ...s, [field]: val } : s)
    } : ex))

  const updateExName = (i: number, name: string) =>
    setExForms(f => f.map((ex, idx) => idx === i ? { ...ex, name } : ex))

  const removeExercise = (i: number) =>
    setExForms(f => f.filter((_, idx) => idx !== i))

  const handleSave = async () => {
    const validEx = exForms.filter(e => e.name.trim())
    if (!validEx.length) return
    setSaving(true)
    const supabase = createClient()

    const { data: workout } = await supabase
      .from('workouts')
      .insert({ user_id: userId, date, type, notes: notes || null })
      .select()
      .single()

    if (workout) {
      const exerciseRows = validEx.map(ex => {
        const setsWithPb = ex.sets.map(s => ({
          ...s,
          is_pb: isPB(exercises, ex.name, s.weight_kg),
        }))
        return { workout_id: workout.id, user_id: userId, name: ex.name, sets: setsWithPb }
      })
      await supabase.from('exercises').insert(exerciseRows)
    }

    setSaving(false)
    setModalOpen(false)
    setExForms([{ name: '', sets: [{ reps: 0, weight_kg: 0 }] }])
    setNotes('')
    router.refresh()
  }

  const deleteWorkout = async (id: string) => {
    const supabase = createClient()
    await supabase.from('workouts').delete().eq('id', id)
    router.refresh()
  }

  // Volume summary
  const weekVolume = weekWorkouts.reduce((total, w) => {
    const exs = exercises.filter(e => e.name && (e as Exercise & { workout_id: string }).workout_id === w.id)
    const vol = exs.reduce((s, ex) => {
      const sets = getExerciseSets(ex)
      return s + sets.reduce((ss, set) => ss + set.reps * set.weight_kg, 0)
    }, 0)
    return total + vol
  }, 0)

  const typeColors: Record<string, string> = {
    Push: 'text-blue-400 bg-blue-500/10',
    Pull: 'text-purple-400 bg-purple-500/10',
    Legs: 'text-rose-400 bg-rose-500/10',
    Cardio: 'text-emerald-400 bg-emerald-500/10',
    Other: 'text-white/50 bg-white/[0.05]',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gym</h1>
          <p className="text-sm text-white/30 mt-0.5">Workouts & progress</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-1.5">
          <Plus size={15} /> Log workout
        </button>
      </div>

      {/* Weekly summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card text-center">
          <p className="label mb-1">This week</p>
          <p className="text-2xl font-bold text-white">{weekWorkouts.length}</p>
          <p className="text-xs text-white/30">sessions</p>
        </div>
        <div className="card text-center">
          <p className="label mb-1">Volume</p>
          <p className="text-2xl font-bold text-white">{weekVolume > 0 ? `${(weekVolume / 1000).toFixed(0)}k` : '—'}</p>
          <p className="text-xs text-white/30">kg lifted</p>
        </div>
        <div className="card text-center">
          <p className="label mb-1">Days</p>
          <p className="text-2xl font-bold text-white">{workouts.length}</p>
          <p className="text-xs text-white/30">last 30d</p>
        </div>
      </div>

      {/* Workout history */}
      <div className="space-y-2">
        {workouts.map(workout => {
          const wExercises = exercises.filter(e => (e as Exercise & { workout_id: string }).workout_id === workout.id)
          const expanded = expandedId === workout.id
          const hasPb = wExercises.some(ex =>
            getExerciseSets(ex).some(s => s.is_pb)
          )

          return (
            <div key={workout.id} className="card-hover">
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => setExpandedId(expanded ? null : workout.id)}
              >
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', typeColors[workout.type] ?? typeColors.Other)}>
                  <Dumbbell size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white/80">{workout.type}</p>
                    {hasPb && (
                      <span className="badge-amber flex items-center gap-0.5">
                        <Trophy size={9} /> PB
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/35">
                    {format(parseISO(workout.date), 'EEE, MMM d')} · {wExercises.length} exercise{wExercises.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={e => { e.stopPropagation(); deleteWorkout(workout.id) }}
                    className="p-1.5 hover:bg-red-500/10 rounded-lg text-white/20 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                  {expanded ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
                </div>
              </div>

              {expanded && wExercises.length > 0 && (
                <div className="mt-4 space-y-3 pl-12">
                  {wExercises.map(ex => {
                    const sets = getExerciseSets(ex)
                    return (
                      <div key={ex.id}>
                        <p className="text-sm font-medium text-white/70 mb-2">{ex.name}</p>
                        <div className="space-y-1">
                          {sets.map((s, si) => (
                            <div key={si} className="flex items-center gap-3 text-xs text-white/40">
                              <span className="w-6 text-white/20">#{si + 1}</span>
                              <span>{s.reps} reps</span>
                              <span>×</span>
                              <span>{s.weight_kg}kg</span>
                              {s.is_pb && (
                                <span className="badge-amber"><Trophy size={9} /> PB</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                  {workout.notes && (
                    <p className="text-xs text-white/30 italic mt-2 pt-2 border-t border-white/[0.06]">
                      &quot;{workout.notes}&quot;
                    </p>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {workouts.length === 0 && (
          <div className="text-center py-12 text-white/20 text-sm">
            No workouts yet. Log your first session!
          </div>
        )}
      </div>

      {/* Log modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log workout" size="lg">
        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label block mb-2">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label block mb-2">Type</label>
              <select value={type} onChange={e => setType(e.target.value)} className="input-field">
                {WORKOUT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label block mb-2">Notes (optional)</label>
            <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. New PB on bench!" className="input-field" />
          </div>

          <div className="divider" />

          {exForms.map((ex, ei) => (
            <div key={ei} className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={ex.name}
                  onChange={e => updateExName(ei, e.target.value)}
                  placeholder="Exercise name"
                  className="input-field flex-1"
                />
                {exForms.length > 1 && (
                  <button onClick={() => removeExercise(ei)} className="p-2 hover:bg-red-500/10 rounded-lg text-white/30 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="pl-2 space-y-2">
                {ex.sets.map((set, si) => (
                  <div key={si} className="flex items-center gap-2">
                    <span className="text-xs text-white/25 w-5">{si + 1}</span>
                    <input
                      type="number"
                      value={set.reps || ''}
                      onChange={e => updateSet(ei, si, 'reps', Number(e.target.value))}
                      placeholder="Reps"
                      className="input-field w-20 text-center"
                    />
                    <span className="text-white/20 text-xs">×</span>
                    <input
                      type="number"
                      step="0.5"
                      value={set.weight_kg || ''}
                      onChange={e => updateSet(ei, si, 'weight_kg', Number(e.target.value))}
                      placeholder="kg"
                      className="input-field w-24 text-center"
                    />
                    {ex.sets.length > 1 && (
                      <button onClick={() => removeSet(ei, si)} className="text-white/20 hover:text-red-400 transition-colors">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={() => addSet(ei)} className="btn-ghost text-xs py-1">+ Add set</button>
              </div>

              {ei < exForms.length - 1 && <div className="divider" />}
            </div>
          ))}

          <button type="button" onClick={addExercise} className="btn-secondary w-full flex items-center justify-center gap-1.5 text-sm">
            <Plus size={14} /> Add exercise
          </button>

          <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
            {saving ? 'Saving…' : 'Save workout'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
