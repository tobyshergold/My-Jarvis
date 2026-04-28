import { createClient } from '@/lib/supabase/server'
import { today, calcStreak } from '@/lib/utils'
import { subDays, format } from 'date-fns'
import HealthClient from './HealthClient'

export default async function HealthPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const todayStr = today()
  const ninetyDaysAgo = format(subDays(new Date(), 90), 'yyyy-MM-dd')

  const [profileRes, todayRes, historyRes] = await Promise.all([
    supabase.from('profiles').select('water_goal').eq('id', user.id).single(),
    supabase.from('health_logs').select('*').eq('user_id', user.id).eq('date', todayStr).single(),
    supabase.from('health_logs').select('*').eq('user_id', user.id)
      .gte('date', ninetyDaysAgo).order('date', { ascending: true }),
  ])

  const history = historyRes.data ?? []
  const streak = calcStreak(history.map(h => h.date))

  return (
    <HealthClient
      userId={user.id}
      profile={profileRes.data}
      todayLog={todayRes.data}
      history={history}
      streak={streak}
      todayStr={todayStr}
    />
  )
}
