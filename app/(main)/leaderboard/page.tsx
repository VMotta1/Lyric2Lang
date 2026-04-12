'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import PageTransition from '@/components/layout/PageTransition'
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
    <PageTransition className="flex flex-col pb-24">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
          Leaderboard
        </h1>
      </div>

      {/* Tabs — sliding pill indicator */}
      <div
        className="flex mx-5 mb-4 rounded-xl p-1"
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

      {/* Top 3 podium */}
      <motion.div
        className="px-5 mb-5"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <div className="flex items-end justify-center gap-3">
          <PodiumCard entry={top3[1]} rank={2} tab={tab} />
          <PodiumCard entry={top3[0]} rank={1} tab={tab} tall />
          <PodiumCard entry={top3[2]} rank={3} tab={tab} />
        </div>
      </motion.div>

      {/* Rest of list */}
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
                transition={{ delay: 0.15 + i * 0.04, duration: 0.22 }}
                className="flex items-center gap-3 rounded-2xl px-4 py-3"
                style={{
                  background: isMe
                    ? 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
                    : 'var(--color-surface-card)',
                  border: isMe ? 'none' : '1px solid var(--color-surface-border)',
                  boxShadow: isMe ? '0 2px 16px rgba(124,58,237,0.3)' : 'none',
                }}
              >
                <span className="w-6 text-center text-sm font-black"
                  style={{ color: isMe ? '#fff' : 'var(--color-text-muted)' }}>
                  {rank}
                </span>
                <span className="text-lg">{LANGUAGE_FLAGS[entry.nativeLanguage]}</span>
                <span className="flex-1 text-sm font-bold truncate"
                  style={{ color: isMe ? '#fff' : 'var(--color-text-primary)' }}>
                  {entry.username}{isMe && ' (You)'}
                </span>
                <span className="text-sm font-black stat-num"
                  style={{ color: isMe ? '#fff' : 'var(--color-xp)' }}>
                  ⭐ {(tab === 'weekly' ? entry.weeklyXP : entry.xp).toLocaleString()}
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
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
        style={{
          background: 'var(--color-surface-card)',
          border: '1px solid var(--color-surface-border)',
          opacity: 0.7,
        }}>
        <span className="text-2xl">👥</span>
        <div>
          <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Friends League
          </p>
          <p className="section-label mt-0.5">Coming Soon</p>
        </div>
      </div>
    </PageTransition>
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

  const color    = PODIUM_COLORS[rank - 1]
  const icon     = PODIUM_ICONS[rank - 1]
  const initials = entry.username.slice(0, 2).toUpperCase()

  return (
    <motion.div
      className={`flex-1 flex flex-col items-center gap-1 ${tall ? 'mb-0' : 'mb-4'}`}
      initial={{ opacity: 0, y: tall ? 20 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank === 1 ? 0.05 : rank === 2 ? 0.15 : 0.2, duration: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
    >
      <span className={tall ? 'text-2xl' : 'text-xl'}>{icon}</span>
      <div
        className={`${tall ? 'w-14 h-14 text-base' : 'w-11 h-11 text-sm'} rounded-full flex items-center justify-center font-black`}
        style={{
          background: entry.isCurrentUser
            ? 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
            : `${color}55`,
          color: '#fff',
          border: `2px solid ${color}`,
          boxShadow: `0 2px 12px ${color}55`,
        }}
      >
        {initials}
      </div>
      <p className="text-xs font-bold text-center truncate w-full px-1"
        style={{ color: 'var(--color-text-primary)' }}>
        {entry.username}
      </p>
      <div
        className={`w-full rounded-t-xl flex flex-col items-center justify-center py-2 gap-0.5 ${tall ? 'h-20' : 'h-14'}`}
        style={{
          background: color + '22',
          border: `1px solid ${color}55`,
          borderBottom: 'none',
        }}
      >
        <span className="text-xs font-black stat-num" style={{ color }}>
          ⭐ {(tab === 'weekly' ? entry.weeklyXP : entry.xp).toLocaleString()}
        </span>
      </div>
    </motion.div>
  )
}
