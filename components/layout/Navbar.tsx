'use client'

import Link from 'next/link'
import { useStore } from '@/lib/store'
import XPBar from '@/components/ui/XPBar'
import HeartCounter from '@/components/ui/HeartCounter'
import StreakBadge from '@/components/ui/StreakBadge'

// ============================================================
// Navbar
// Logo left | XP bar center | hearts + streak + avatar right
// Fixed to top, sits above page content.
// ============================================================

export default function Navbar() {
  const user = useStore(s => s.user)

  return (
    <header
      className="h-14 flex items-center px-4 gap-3 shrink-0"
      style={{
        background: 'var(--color-surface-card)',
        borderBottom: '1px solid var(--color-surface-border)',
      }}
    >
      {/* Logo */}
      <Link href="/" className="shrink-0 flex items-center gap-1.5">
        <span className="text-xl">🎵</span>
        <span className="font-bold text-base hidden xs:block" style={{ color: 'var(--color-primary-light)' }}>
          LyricLang
        </span>
      </Link>

      {/* XP bar — takes remaining space */}
      {user && (
        <div className="flex-1 min-w-0">
          <XPBar xp={user.xp} variant="thin" />
        </div>
      )}

      {/* Right: hearts + streak + avatar */}
      {user && (
        <div className="flex items-center gap-3 shrink-0">
          <HeartCounter hearts={user.hearts} />
          <StreakBadge streak={user.streak} size="sm" />
          {/* Avatar: initials circle */}
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'var(--color-primary)', color: 'var(--color-text-primary)' }}
          >
            {user.username.slice(0, 2).toUpperCase()}
          </div>
        </div>
      )}
    </header>
  )
}
