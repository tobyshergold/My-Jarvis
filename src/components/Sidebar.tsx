'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Zap, LayoutDashboard, Heart, Dumbbell, UtensilsCrossed, BookOpen, Settings, LogOut, Flame } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/health', icon: Heart, label: 'Health' },
  { href: '/gym', icon: Dumbbell, label: 'Gym' },
  { href: '/nutrition', icon: UtensilsCrossed, label: 'Nutrition' },
  { href: '/journal', icon: BookOpen, label: 'Journal' },
]

interface SidebarProps {
  streak?: number
}

export default function Sidebar({ streak = 0 }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 h-screen sticky top-0 border-r border-white/[0.05] bg-[#080e1a]">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/[0.05]">
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center shrink-0">
          <Zap size={15} className="text-amber-400" />
        </div>
        <span className="font-semibold text-white tracking-tight">Jarvis</span>
      </div>

      {/* Date + Streak */}
      <div className="px-5 py-4 border-b border-white/[0.05]">
        <p className="text-xs text-white/30 mb-1">{format(new Date(), 'EEEE, MMMM d')}</p>
        {streak > 0 && (
          <div className="flex items-center gap-1.5">
            <Flame size={13} className="text-amber-400" />
            <span className="text-xs text-amber-400 font-medium">{streak} day streak</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                active
                  ? 'bg-amber-500/10 text-amber-400 font-medium'
                  : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]'
              )}
            >
              <Icon size={16} className={active ? 'text-amber-400' : ''} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/[0.05] space-y-0.5">
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
            pathname === '/settings'
              ? 'bg-amber-500/10 text-amber-400 font-medium'
              : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]'
          )}
        >
          <Settings size={16} />
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/30 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-150"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
