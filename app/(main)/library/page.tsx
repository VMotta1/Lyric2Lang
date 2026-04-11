'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import SongCard from '@/components/ui/SongCard'
import { DEMO_SONGS, LOCKED_SONGS } from '@/data/songs'
import type { Language } from '@/types'

// ============================================================
// Library Page
// Language filter tabs + Available Now + Coming Soon sections.
// ============================================================

const FILTERS: { label: string; value: Language | 'all' }[] = [
  { label: 'All',     value: 'all' },
  { label: '🇪🇸 Spanish', value: 'es' },
  { label: '🇫🇷 French',  value: 'fr' },
  { label: '🇬🇧 English', value: 'en' },
]

export default function LibraryPage() {
  const user = useStore(s => s.user)
  const [filter, setFilter] = useState<Language | 'all'>('all')

  const filtered = filter === 'all'
    ? DEMO_SONGS
    : DEMO_SONGS.filter(s => s.language === filter)

  return (
    <div className="flex flex-col pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Song Library
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          Choose a song to start learning
        </p>
      </div>

      {/* Language filter tabs */}
      <div className="flex gap-2 px-5 pb-4 overflow-x-auto">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className="shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-opacity active:opacity-70"
            style={{
              background: filter === f.value ? 'var(--color-primary)' : 'var(--color-surface-card)',
              color: filter === f.value ? '#fff' : 'var(--color-text-secondary)',
              border: filter === f.value ? 'none' : '1px solid var(--color-surface-border)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Available Now */}
      <div className="px-5">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Available Now
        </p>
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(song => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="px-5 mt-6">
        <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Coming Soon
        </p>
        <div className="grid grid-cols-2 gap-3">
          {LOCKED_SONGS
            .filter(s => filter === 'all' || s.language === filter)
            .map(song => (
              <SongCard
                key={song.id}
                song={{ ...song, thumbnailUrl: '', totalXP: 0 }}
              />
            ))}
        </div>
      </div>
    </div>
  )
}
