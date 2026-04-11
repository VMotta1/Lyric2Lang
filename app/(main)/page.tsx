'use client'

import Link from 'next/link'
import { useStore } from '@/lib/store'
import { DEMO_SONGS } from '@/data/songs'
import SongCard from '@/components/ui/SongCard'
import StreakBadge from '@/components/ui/StreakBadge'

// ============================================================
// Dashboard  /
// Greeting, streak, quick stats, featured songs.
// ============================================================

const LANGUAGE_FLAGS: Record<string, string> = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷' }
const LANGUAGE_NAMES: Record<string, string> = { en: 'English', es: 'Spanish', fr: 'French' }

export default function DashboardPage() {
  const user = useStore(s => s.user)

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      </div>
    )
  }

  // Featured songs: songs matching the user's learning language, up to 2
  const featured = DEMO_SONGS
    .filter(s => s.language === user.activePair.to || user.activePair.to === 'en' && s.language === 'en')
    .slice(0, 2)

  const featuredFallback = featured.length < 2
    ? [...featured, ...DEMO_SONGS.filter(s => !featured.includes(s))].slice(0, 2)
    : featured

  const completedCount = user.completedSongs.length
  const inProgress = DEMO_SONGS.find(s =>
    user.progress[s.id] && !user.progress[s.id].completed
  )

  return (
    <div className="flex flex-col pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-2">
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Welcome back</p>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {user.username}
        </h1>
      </div>

      {/* Streak + pair */}
      <div className="px-5 mt-2 flex items-center gap-3">
        <StreakBadge streak={user.streak} size="md" />
        <div className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
          style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
          <span className="text-sm">{LANGUAGE_FLAGS[user.activePair.from]}</span>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>→</span>
          <span className="text-sm">{LANGUAGE_FLAGS[user.activePair.to]}</span>
          <span className="text-xs ml-1" style={{ color: 'var(--color-text-secondary)' }}>
            {LANGUAGE_NAMES[user.activePair.to]}
          </span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="px-5 mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Total XP',   value: user.xp.toLocaleString(),    color: 'var(--color-xp)' },
          { label: 'Level',      value: String(user.level),           color: 'var(--color-primary-light)' },
          { label: 'Completed',  value: String(completedCount),       color: 'var(--color-accent)' },
        ].map(stat => (
          <div key={stat.label}
            className="rounded-2xl p-3 flex flex-col items-center gap-0.5"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
            <span className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</span>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Continue where you left off */}
      {inProgress && (
        <div className="px-5 mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: 'var(--color-text-muted)' }}>
            Continue Learning
          </p>
          <Link href={`/learn/${inProgress.id}`} className="block">
            <div className="rounded-2xl p-4 flex items-center gap-4"
              style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-primary)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://img.youtube.com/vi/${inProgress.youtubeId}/hqdefault.jpg`}
                alt={inProgress.title}
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {inProgress.title}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
                  {inProgress.artist}
                </p>
              </div>
              <span className="text-xl">▶</span>
            </div>
          </Link>
        </div>
      )}

      {/* Featured songs */}
      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}>
            Featured Songs
          </p>
          <Link href="/library" className="text-xs" style={{ color: 'var(--color-primary-light)' }}>
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {featuredFallback.map(song => (
            <SongCard key={song.id} song={song} size="default" />
          ))}
        </div>
      </div>

      {/* Weekly XP */}
      <div className="mx-5 mt-5 rounded-2xl p-4"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
        <p className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: 'var(--color-text-muted)' }}>
          This Week
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold" style={{ color: 'var(--color-xp)' }}>
            ⭐ {user.weeklyXP}
          </span>
          <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>XP earned</span>
        </div>
      </div>
    </div>
  )
}
