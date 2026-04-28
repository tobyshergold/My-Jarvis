import { createClient } from '@/lib/supabase/server'
import { today } from '@/lib/utils'
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns'
import GymClient from './GymClient'

export default async function GymPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const todayStr = today()
  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const weekEnd = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')

  const [workoutsRes, exercisesRes] = await Promise.all([
    supabase.from('workouts').select('*').eq('user_id', user.id)
      .gte('date', thirtyDaysAgo).order('date', { ascending: false }),
    supabase.from('exercises').select('*').eq('user_id', user.id),
  ])

  const workouts = workoutsRes.data ?? []
  const exercises = exercisesRes.data ?? []

  const weekWorkouts = workouts.filter(w => w.date >= weekStart && w.date <= weekEnd)

  return (
    <GymClient
      userId={user.id}
      workouts={workouts}
      exercises={exercises}
      weekWorkouts={weekWorkouts}
      todayStr={todayStr}
    />
  )
}
