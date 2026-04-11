'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import type { LeaderboardEntry } from '@/types'

// ============================================================
// Leaderboard Page  /leaderboard
// This Week / All Time tabs. Top-3 podium. Ranked list.
// Current user row highlighted + sticky if outside top 10.
// ============================================================

const LANGUAGE_FLAGS: Record<string, string> = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷' }

const PODIUM_COLORS = ['#F59E0B', '#94A3B8', '#CD7F32'] // gold, silver, bronze
const PODIUM_ICONS  = ['🥇', '🥈', '🥉']

export default function LeaderboardPage() {
  const user        = useStore(s => s.user)
  const leaderboard = useStore(s => s.leaderboard)
  const [tab, setTab] = useState<'weekly' | 'alltime'>('weekly')

  // Build full list: seeded + current user
  const currentUserEntry: LeaderboardEntry | null = user
    ? {
        userId: user.id,
        username: user.username,
        nativeLanguage: user.nativeLanguage,
        xp: user.xp,
        weeklyXP: user.weeklyXP,
        level: user.level,
        isDemo: false,
        isCurrentUser: true,
      }
    : null

  const allEntries = currentUserEntry
    ? [...leaderboard.filter(e => !e.isCurrentUser), currentUserEntry]
    : leaderboard

  const sorted = [...allEntries].sort((a, b) =>
    tab === 'weekly' ? b.weeklyXP - a.weeklyXP : b.xp - a.xp
  )

  const currentRank = currentUserEntry
    ? sorted.findIndex(e => e.isCurrentUser) + 1
    : null

  const top3   = sorted.slice(0, 3)
  const rest   = sorted.slice(3)
  const userInTop10 = currentRank !== null && currentRank <= 10

  return (
    <div className="flex flex-col pb-24">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Leaderboard
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 px-5 pb-4">
        {(['weekly', 'alltime'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 rounded-xl py-2 text-sm font-medium"
            style={{
              background: tab === t ? 'var(--color-primary)' : 'var(--color-surface-card)',
              color: tab === t ? '#fff' : 'var(--color-text-secondary)',
              border: tab === t ? 'none' : '1px solid var(--color-surface-border)',
            }}
          >
            {t === 'weekly' ? 'This Week' : 'All Time'}
          </button>
        ))}
      </div>

      {/* Top 3 podium */}
      <div className="px-5 mb-5">
        <div className="flex items-end justify-center gap-3">
          {/* 2nd place */}
          <PodiumCard entry={top3[1]} rank={2} tab={tab} />
          {/* 1st place — taller */}
          <PodiumCard entry={top3[0]} rank={1} tab={tab} tall />
          {/* 3rd place */}
          <PodiumCard entry={top3[2]} rank={3} tab={tab} />
        </div>
      </div>

      {/* Rest of list */}
      <div className="px-5 flex flex-col gap-2">
        {rest.map((entry, i) => {
          const rank = i + 4
          const isMe = entry.isCurrentUser
          return (
            <div
              key={entry.userId}
              className="flex items-center gap-3 rounded-2xl px-4 py-3"
              style={{
                background: isMe ? 'var(--color-primary)' : 'var(--color-surface-card)',
                border: isMe ? 'none' : '1px solid var(--color-surface-border)',
              }}
            >
              <span className="w-6 text-center text-sm font-bold"
                style={{ color: isMe ? '#fff' : 'var(--color-text-muted)' }}>
                {rank}
              </span>
              <span className="text-lg">{LANGUAGE_FLAGS[entry.nativeLanguage]}</span>
              <span className="flex-1 text-sm font-medium truncate"
                style={{ color: isMe ? '#fff' : 'var(--color-text-primary)' }}>
                {entry.username} {isMe && '(You)'}
              </span>
              <span className="text-sm font-bold"
                style={{ color: isMe ? '#fff' : 'var(--color-xp)' }}>
                ⭐ {(tab === 'weekly' ? entry.weeklyXP : entry.xp).toLocaleString()}
              </span>
            </div>
          )
        })}
      </div>

      {/* Sticky current user row if outside top 10 */}
      {!userInTop10 && currentUserEntry && currentRank && (
        <div className="fixed bottom-16 left-0 right-0 px-5">
          <div className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{ background: 'var(--color-primary)', boxShadow: '0 -4px 20px rgba(124,58,237,0.4)' }}>
            <span className="w-6 text-center text-sm font-bold text-white">{currentRank}</span>
            <span className="text-lg">{LANGUAGE_FLAGS[currentUserEntry.nativeLanguage]}</span>
            <span className="flex-1 text-sm font-medium text-white truncate">
              {currentUserEntry.username} (You)
            </span>
            <span className="text-sm font-bold text-white">
              ⭐ {(tab === 'weekly' ? currentUserEntry.weeklyXP : currentUserEntry.xp).toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* Friends Coming Soon banner */}
      <div className="mx-5 mt-6 rounded-2xl p-4 flex items-center gap-3"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
        <span className="text-2xl">👥</span>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Friends League
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Coming Soon</p>
        </div>
      </div>
    </div>
  )
}

function PodiumCard({
  entry,
  rank,
  tab,
  tall = false,
}: {
  entry: LeaderboardEntry | undefined
  rank: number
  tab: 'weekly' | 'alltime'
  tall?: boolean
}) {
  if (!entry) return <div className="flex-1" />

  const color = PODIUM_COLORS[rank - 1]
  const icon  = PODIUM_ICONS[rank - 1]
  const initials = entry.username.slice(0, 2).toUpperCase()

  return (
    <div className={`flex-1 flex flex-col items-center gap-1 ${tall ? 'mb-0' : 'mb-4'}`}>
      <span className="text-xl">{icon}</span>
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold"
        style={{ background: entry.isCurrentUser ? 'var(--color-primary)' : 'var(--color-surface-border)', color: '#fff' }}
      >
        {initials}
      </div>
      <p className="text-xs font-medium text-center truncate w-full"
        style={{ color: 'var(--color-text-primary)' }}>
        {entry.username}
      </p>
      <div
        className={`w-full rounded-t-xl flex items-center justify-center py-2 ${tall ? 'h-20' : 'h-14'}`}
        style={{ background: color + '33', border: `1px solid ${color}44` }}
      >
        <span className="text-xs font-bold" style={{ color }}>
          ⭐ {(tab === 'weekly' ? entry.weeklyXP : entry.xp).toLocaleString()}
        </span>
      </div>
    </div>
  )
}
