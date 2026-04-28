import { createClient } from '@/lib/supabase/server'
import { today } from '@/lib/utils'
import NutritionClient from './NutritionClient'

export default async function NutritionPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const todayStr = today()

  const [profileRes, mealsRes] = await Promise.all([
    supabase.from('profiles').select('calorie_goal, protein_goal, carbs_goal, fat_goal').eq('id', user.id).single(),
    supabase.from('nutrition_logs').select('*').eq('user_id', user.id).eq('date', todayStr).order('created_at'),
  ])

  return (
    <NutritionClient
      userId={user.id}
      profile={profileRes.data}
      meals={mealsRes.data ?? []}
      todayStr={todayStr}
    />
  )
}
