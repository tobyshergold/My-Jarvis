import { createClient } from '@/lib/supabase/server'
import { getGreeting, today } from '@/lib/utils'
import { format } from 'date-fns'
import DashboardClient from './DashboardClient'

async function getQuote() {
  try {
    const res = await fetch('https://api.quotable.io/random?tags=motivational,success', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) throw new Error()
    const data = await res.json()
    return { text: data.content, author: data.author }
  } catch {
    return {
      text: 'The secret of getting ahead is getting started.',
      author: 'Mark Twain',
    }
  }
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const todayStr = today()

  const [profileRes, healthRes, journalRes, nutritionRes, workoutsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('health_logs').select('*').eq('user_id', user.id).eq('date', todayStr).single(),
    supabase.from('journal_entries').select('*').eq('user_id', user.id).eq('date', todayStr).single(),
    supabase.from('nutrition_logs').select('*').eq('user_id', user.id).eq('date', todayStr),
    supabase.from('workouts').select('*').eq('user_id', user.id).eq('date', todayStr),
  ])

  const quote = await getQuote()

  const profile = profileRes.data
  const todayHealth = healthRes.data
  const todayJournal = journalRes.data
  const todayNutrition = nutritionRes.data ?? []
  const todayWorkout = workoutsRes.data?.[0] ?? null

  const totalCalories = todayNutrition.reduce((s, m) => s + m.calories, 0)
  const greeting = getGreeting(profile?.name ?? 'Toby')

  return (
    <DashboardClient
      greeting={greeting}
      quote={quote}
      profile={profile}
      todayHealth={todayHealth}
      todayJournal={todayJournal}
      totalCalories={totalCalories}
      todayWorkout={todayWorkout}
      userId={user.id}
      todayStr={todayStr}
    />
  )
}
