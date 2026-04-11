'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import XPBar from '@/components/ui/XPBar'
import StreakBadge from '@/components/ui/StreakBadge'
import LanguageSelector from '@/components/layout/LanguageSelector'
import type { LanguagePair } from '@/types'

// ============================================================
// Profile Page  /profile
// Avatar, XP bar, stats grid, language pair, switch modal.
// ============================================================

const LANGUAGE_FLAGS: Record<string, string> = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷' }
const LANGUAGE_NAMES: Record<string, string> = { en: 'English', es: 'Spanish', fr: 'French' }

export default function ProfilePage() {
  const user = useStore(s => s.user)
  const setActivePair = useStore(s => s.setActivePair)
  const [showSelector, setShowSelector] = useState(false)

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      </div>
    )
  }

  function handlePairSelect(pair: LanguagePair) {
    setActivePair(pair)
    setShowSelector(false)
  }

  const initials = user.username.slice(0, 2).toUpperCase()

  return (
    <>
      <div className="flex flex-col pb-8">
        {/* Avatar + name */}
        <div className="flex flex-col items-center pt-8 pb-4 px-5">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold mb-3"
            style={{ background: 'var(--color-primary)', color: '#fff' }}
          >
            {initials}
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {user.username}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            Native: {LANGUAGE_FLAGS[user.nativeLanguage]} {LANGUAGE_NAMES[user.nativeLanguage]}
          </p>
        </div>

        {/* XP bar */}
        <div className="px-5 mb-4">
          <div className="rounded-2xl p-4"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
            <XPBar xp={user.xp} variant="full" />
          </div>
        </div>

        {/* Stats grid */}
        <div className="px-5 grid grid-cols-2 gap-3 mb-4">
          {[
            { label: 'Total XP',      value: user.xp.toLocaleString(),         color: 'var(--color-xp)',            icon: '⭐' },
            { label: 'Weekly XP',     value: user.weeklyXP.toLocaleString(),    color: 'var(--color-xp)',            icon: '📅' },
            { label: 'Day Streak',    value: String(user.streak),               color: 'var(--color-accent)',        icon: '🔥' },
            { label: 'Songs Done',    value: String(user.completedSongs.length), color: 'var(--color-primary-light)', icon: '🎵' },
          ].map(stat => (
            <div key={stat.label}
              className="rounded-2xl p-4 flex flex-col gap-1"
              style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
              <span className="text-xl">{stat.icon}</span>
              <span className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</span>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Streak badge */}
        <div className="px-5 mb-4">
          <div className="rounded-2xl p-4 flex items-center gap-3"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
            <StreakBadge streak={user.streak} size="md" />
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {user.streak} day streak — keep it up!
            </p>
          </div>
        </div>

        {/* Active language pair */}
        <div className="px-5 mb-4">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'var(--color-text-muted)' }}>
            Learning
          </p>
          <div className="rounded-2xl p-4 flex items-center justify-between"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{LANGUAGE_FLAGS[user.activePair.from]}</span>
              <span style={{ color: 'var(--color-text-muted)' }}>→</span>
              <span className="text-2xl">{LANGUAGE_FLAGS[user.activePair.to]}</span>
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                {LANGUAGE_NAMES[user.activePair.to]}
              </span>
            </div>
            <button
              onClick={() => setShowSelector(true)}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold"
              style={{ background: 'var(--color-primary)', color: '#fff' }}
            >
              Switch
            </button>
          </div>
        </div>

        {/* Learning languages */}
        <div className="px-5">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'var(--color-text-muted)' }}>
            Languages
          </p>
          <div className="flex gap-2 flex-wrap">
            {user.learningLanguages.map(lang => (
              <div key={lang}
                className="flex items-center gap-2 rounded-xl px-3 py-2"
                style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
                <span className="text-lg">{LANGUAGE_FLAGS[lang]}</span>
                <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {LANGUAGE_NAMES[lang]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Language selector modal */}
      {showSelector && (
        <LanguageSelector
          current={user.activePair}
          nativeLanguage={user.nativeLanguage}
          onSelect={handlePairSelect}
          onClose={() => setShowSelector(false)}
        />
      )}
    </>
  )
}
