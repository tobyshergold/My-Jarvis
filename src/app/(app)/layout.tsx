import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/Sidebar'
import BottomNav from '@/components/BottomNav'
import { calcStreak } from '@/lib/utils'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Compute streak from health logs + journal entries
  const [{ data: healthDates }, { data: journalDates }] = await Promise.all([
    supabase.from('health_logs').select('date').eq('user_id', user.id),
    supabase.from('journal_entries').select('date').eq('user_id', user.id),
  ])

  const allDates = new Set([
    ...(healthDates?.map(r => r.date) ?? []),
    ...(journalDates?.map(r => r.date) ?? []),
  ])

  const streak = calcStreak(Array.from(allDates))

  return (
    <div className="flex min-h-screen">
      <Sidebar streak={streak} />
      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
