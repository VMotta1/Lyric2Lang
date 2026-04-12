'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import SongCard from '@/components/ui/SongCard'
import PageTransition from '@/components/layout/PageTransition'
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
    <PageTransition className="flex flex-col pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
          Song Library
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
          Choose a song to start learning
        </p>
      </div>

      {/* Language filter tabs */}
      <div className="flex gap-2 px-5 pb-4 overflow-x-auto no-scrollbar">
        {FILTERS.map(f => (
          <motion.button
            key={f.value}
            whileTap={{ scale: 0.93 }}
            onClick={() => setFilter(f.value)}
            className="relative shrink-0 rounded-xl px-4 py-2 text-sm font-bold overflow-hidden"
            style={{
              background: filter === f.value ? 'var(--color-primary)' : 'var(--color-surface-card)',
              color: filter === f.value ? '#fff' : 'var(--color-text-secondary)',
              border: filter === f.value ? 'none' : '1px solid var(--color-surface-border)',
              boxShadow: filter === f.value ? '0 2px 12px rgba(124,58,237,0.35)' : 'none',
            }}
          >
            {f.label}
          </motion.button>
        ))}
      </div>

      {/* Available Now */}
      <div className="px-5">
        <p className="section-label mb-3">Available Now</p>
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((song, i) => (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.25 }}
            >
              <SongCard song={song} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="px-5 mt-6">
        <p className="section-label mb-3">Coming Soon</p>
        <div className="grid grid-cols-2 gap-3">
          {LOCKED_SONGS
            .filter(s => filter === 'all' || s.language === filter)
            .map((song, i) => (
              <motion.div
                key={song.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05, duration: 0.25 }}
              >
                <SongCard song={{ ...song, thumbnailUrl: '', totalXP: 0 }} />
              </motion.div>
            ))}
        </div>
      </div>
    </PageTransition>
  )
}
