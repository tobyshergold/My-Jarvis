import { createClient } from '@/lib/supabase/server'
import { today, calcStreak } from '@/lib/utils'
import JournalClient from './JournalClient'

export default async function JournalPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const todayStr = today()

  const [todayRes, allRes] = await Promise.all([
    supabase.from('journal_entries').select('*').eq('user_id', user.id).eq('date', todayStr).single(),
    supabase.from('journal_entries').select('*').eq('user_id', user.id).order('date', { ascending: false }),
  ])

  const entries = allRes.data ?? []
  const streak = calcStreak(entries.map(e => e.date))

  return (
    <JournalClient
      userId={user.id}
      todayEntry={todayRes.data}
      entries={entries}
      streak={streak}
      todayStr={todayStr}
    />
  )
}
