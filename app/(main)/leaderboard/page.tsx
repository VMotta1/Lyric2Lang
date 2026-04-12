'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import PageTransition from '@/components/layout/PageTransition'
import type { LeaderboardEntry } from '@/types'

// ============================================================
// Leaderboard — Reform transformation
// Physical podium with shimmer on #1 (gold), silver, bronze.
// Ranked list: current user gets purple left border.
// Friends League as frosted glass locked card.
// ============================================================

const LANGUAGE_FLAGS: Record<string, string> = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷' }

const PODIUM_COLORS = {
  1: '#F59E0B',   // gold
  2: '#94A3B8',   // silver
  3: '#92400E',   // bronze
} as const

const PODIUM_HEIGHTS = { 1: 110, 2: 80, 3: 60 } as const

export default function LeaderboardPage() {
  const user        = useStore(s => s.user)
  const leaderboard = useStore(s => s.leaderboard)
  const [tab, setTab] = useState<'weekly' | 'alltime'>('weekly')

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

  const top3 = sorted.slice(0, 3)
  const rest = sorted.slice(3)
  const userInTop10 = currentRank !== null && currentRank <= 10

  return (
    <PageTransition className="flex flex-col pb-28">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="text-2xl font-black tracking-tight" style={{ color: '#F0EDFF' }}>
          Leaderboard
        </h1>
      </div>

      {/* Tab selector */}
      <div
        className="flex mx-5 mb-5 rounded-xl p-1"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
      >
        {(['weekly', 'alltime'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="relative flex-1 rounded-lg py-2 text-sm font-bold z-10"
            style={{ color: tab === t ? '#fff' : 'var(--color-text-muted)' }}
          >
            {tab === t && (
              <motion.div
                layoutId="lb-tab"
                className="absolute inset-0 rounded-lg"
                style={{ background: 'var(--color-primary)', boxShadow: '0 2px 8px rgba(124,58,237,0.4)' }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">{t === 'weekly' ? 'This Week' : 'All Time'}</span>
          </button>
        ))}
      </div>

      {/* Podium */}
      <motion.div
        className="px-5 mb-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <div className="flex items-end justify-center gap-3">
          {/* #2 — left, shorter */}
          <PodiumBlock entry={top3[1]} rank={2} tab={tab} />
          {/* #1 — center, tallest with shimmer */}
          <PodiumBlock entry={top3[0]} rank={1} tab={tab} />
          {/* #3 — right, shortest */}
          <PodiumBlock entry={top3[2]} rank={3} tab={tab} />
        </div>
      </motion.div>

      {/* Ranked list (4th onward) */}
      <div className="px-5 flex flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {rest.map((entry, i) => {
            const rank = i + 4
            const isMe = entry.isCurrentUser
            return (
              <motion.div
                key={entry.userId}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + i * 0.04, duration: 0.22 }}
                className="flex items-center gap-3 rounded-2xl px-4 py-3"
                style={{
                  background: isMe ? 'rgba(124,58,237,0.08)' : 'var(--color-surface-card)',
                  border: isMe
                    ? '1px solid rgba(124,58,237,0.3)'
                    : '1px solid var(--color-surface-border)',
                  borderLeft: isMe ? '2px solid #7C3AED' : '1px solid var(--color-surface-border)',
                }}
              >
                <span
                  className="w-6 text-center text-sm font-black"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {rank}
                </span>
                <span className="text-lg">{LANGUAGE_FLAGS[entry.nativeLanguage]}</span>
                <span
                  className="flex-1 text-sm font-bold truncate"
                  style={{ color: isMe ? 'var(--color-primary-light)' : '#F0EDFF' }}
                >
                  {entry.username}{isMe && ' (You)'}
                </span>
                <span
                  className="text-sm font-black stat-num"
                  style={{ color: '#F59E0B' }}
                >
                  ⭐ {(tab === 'weekly' ? entry.weeklyXP : entry.xp).toLocaleString()}
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Sticky current user if outside top 10 */}
      {!userInTop10 && currentUserEntry && currentRank && (
        <div className="fixed bottom-16 left-0 right-0 px-5 z-20">
          <div
            className="flex items-center gap-3 rounded-2xl px-4 py-3"
            style={{
              background: 'var(--color-primary)',
              boxShadow: '0 -4px 20px rgba(124,58,237,0.5)',
            }}
          >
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

      {/* Friends League — frosted glass locked card */}
      <div className="mx-5 mt-6">
        <div
          className="glass-card rounded-2xl p-4 flex items-center gap-3"
          style={{ opacity: 0.75 }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'rgba(124,58,237,0.2)' }}
          >
            <span className="text-xl">🔒</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold" style={{ color: '#F0EDFF' }}>Friends League</p>
            <p className="section-label mt-0.5">Coming Soon</p>
          </div>
          <div
            className="text-xs font-bold px-2.5 py-1 rounded-full"
            style={{
              background: 'rgba(124,58,237,0.2)',
              color: 'var(--color-primary-light)',
              border: '1px solid rgba(124,58,237,0.3)',
            }}
          >
            Soon
          </div>
        </div>
      </div>
    </PageTransition>
  )
}

// ── Podium Block ─────────────────────────────────────────────

function PodiumBlock({
  entry,
  rank,
  tab,
}: {
  entry: LeaderboardEntry | undefined
  rank: 1 | 2 | 3
  tab: 'weekly' | 'alltime'
}) {
  if (!entry) return <div className="flex-1" />

  const color    = PODIUM_COLORS[rank]
  const height   = PODIUM_HEIGHTS[rank]
  const initials = entry.username.slice(0, 2).toUpperCase()
  const isFirst  = rank === 1
  const xp       = tab === 'weekly' ? entry.weeklyXP : entry.xp

  return (
    <motion.div
      className="flex-1 flex flex-col items-center"
      initial={{ opacity: 0, y: isFirst ? 20 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: rank === 1 ? 0.05 : rank === 2 ? 0.15 : 0.22,
        duration: 0.3,
        type: 'spring',
        stiffness: 260,
        damping: 20,
      }}
    >
      {/* Rank medal */}
      <span className={isFirst ? 'text-2xl mb-1' : 'text-xl mb-1'}>
        {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
      </span>

      {/* Avatar */}
      <div
        className={`${isFirst ? 'w-14 h-14 text-base' : 'w-11 h-11 text-sm'} rounded-full flex items-center justify-center font-black mb-1`}
        style={{
          background: entry.isCurrentUser
            ? 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
            : `${color}44`,
          color: '#fff',
          border: `2px solid ${color}`,
          boxShadow: `0 2px 12px ${color}55`,
        }}
      >
        {initials}
      </div>

      {/* Username */}
      <p
        className="text-xs font-bold text-center truncate w-full px-1 mb-1"
        style={{ color: '#F0EDFF' }}
      >
        {entry.username}
      </p>

      {/* Podium block */}
      <div
        className={`w-full rounded-t-xl flex flex-col items-center justify-center py-2 gap-0.5 ${isFirst ? 'podium-shimmer' : ''}`}
        style={{
          height,
          background: `${color}18`,
          border: `1px solid ${color}55`,
          borderBottom: 'none',
        }}
      >
        <span className="text-xs font-black stat-num" style={{ color }}>
          ⭐ {xp.toLocaleString()}
        </span>
        <span className="text-[10px] font-medium" style={{ color: `${color}99` }}>
          #{rank}
        </span>
      </div>
    </motion.div>
  )
}
