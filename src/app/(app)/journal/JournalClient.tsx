'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Flame, Search, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { format, parseISO } from 'date-fns'
import { cn } from '@/lib/utils'
import type { JournalEntry } from '@/types/database'

interface Props {
  userId: string
  todayEntry: JournalEntry | null
  entries: JournalEntry[]
  streak: number
  todayStr: string
}

export default function JournalClient({ userId, todayEntry, entries, streak, todayStr }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const [grateful, setGrateful] = useState(todayEntry?.grateful ?? '')
  const [focus, setFocus] = useState(todayEntry?.focus ?? '')
  const [reflection, setReflection] = useState(todayEntry?.reflection ?? '')
  const [freeWrite, setFreeWrite] = useState(todayEntry?.free_write ?? '')

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    const payload = {
      user_id: userId,
      date: todayStr,
      grateful: grateful || null,
      focus: focus || null,
      reflection: reflection || null,
      free_write: freeWrite || null,
    }

    if (todayEntry) {
      await supabase.from('journal_entries').update(payload).eq('id', todayEntry.id)
    } else {
      await supabase.from('journal_entries').insert(payload)
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 2000)
    startTransition(() => router.refresh())
  }

  const filtered = entries.filter(e => {
    if (!search) return true
    const q = search.toLowerCase()
    return [e.grateful, e.focus, e.reflection, e.free_write]
      .some(field => field?.toLowerCase().includes(q))
  })

  const pastEntries = filtered.filter(e => e.date !== todayStr)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Journal</h1>
          <p className="text-sm text-white/30 mt-0.5">Daily reflection</p>
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-1.5 badge-amber">
            <Flame size={12} />
            <span>{streak} day streak</span>
          </div>
        )}
      </div>

      {/* Today's entry */}
      <div className="card space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Today — {format(new Date(), 'MMMM d, yyyy')}</h2>
        </div>

        <div>
          <label className="label block mb-2">🙏 What are you grateful for?</label>
          <textarea
            value={grateful}
            onChange={e => setGrateful(e.target.value)}
            placeholder="I'm grateful for..."
            rows={2}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="label block mb-2">🎯 What is your focus today?</label>
          <textarea
            value={focus}
            onChange={e => setFocus(e.target.value)}
            placeholder="Today I will focus on..."
            rows={2}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="label block mb-2">💭 How did today go?</label>
          <textarea
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            placeholder="Today was..."
            rows={3}
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="label block mb-2">Free write</label>
          <textarea
            value={freeWrite}
            onChange={e => setFreeWrite(e.target.value)}
            placeholder="Anything on your mind..."
            rows={5}
            className="input-field resize-none"
          />
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full sm:w-auto">
          {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save entry'}
        </button>
      </div>

      {/* Past entries */}
      {entries.length > 1 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-title">Past entries</h2>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search entries..."
                className="input-field pl-8 py-1.5 text-xs w-40"
              />
            </div>
          </div>

          <div className="space-y-2">
            {pastEntries.map(entry => {
              const expanded = expandedId === entry.id
              const preview = entry.grateful || entry.focus || entry.reflection || entry.free_write || ''

              return (
                <div key={entry.id} className="card-hover">
                  <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => setExpandedId(expanded ? null : entry.id)}
                  >
                    <div className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                      <BookOpen size={14} className="text-purple-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white/80">
                        {format(parseISO(entry.date), 'EEEE, MMMM d')}
                      </p>
                      {!expanded && preview && (
                        <p className="text-xs text-white/30 truncate mt-0.5">{preview.slice(0, 80)}{preview.length > 80 ? '…' : ''}</p>
                      )}
                    </div>
                    {expanded ? <ChevronUp size={13} className="text-white/25 shrink-0" /> : <ChevronDown size={13} className="text-white/25 shrink-0" />}
                  </div>

                  {expanded && (
                    <div className="mt-4 space-y-3 pl-11">
                      {entry.grateful && (
                        <div>
                          <p className="label mb-1">Grateful</p>
                          <p className="text-sm text-white/60 leading-relaxed">{entry.grateful}</p>
                        </div>
                      )}
                      {entry.focus && (
                        <div>
                          <p className="label mb-1">Focus</p>
                          <p className="text-sm text-white/60 leading-relaxed">{entry.focus}</p>
                        </div>
                      )}
                      {entry.reflection && (
                        <div>
                          <p className="label mb-1">Reflection</p>
                          <p className="text-sm text-white/60 leading-relaxed">{entry.reflection}</p>
                        </div>
                      )}
                      {entry.free_write && (
                        <div>
                          <p className="label mb-1">Free write</p>
                          <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{entry.free_write}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
