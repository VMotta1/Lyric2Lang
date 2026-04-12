'use client'

import Link from 'next/link'
import { useStore } from '@/lib/store'
import HeartCounter from '@/components/ui/HeartCounter'
import StreakBadge from '@/components/ui/StreakBadge'
import { getXPToNextLevel } from '@/lib/xp'

// ============================================================
// Navbar — Reform transformation
// Deep navy bg with backdrop blur, XP glow bar below,
// hearts + streak + avatar right side.
// ============================================================

export default function Navbar() {
  const user = useStore(s => s.user)
  const { progress } = user ? getXPToNextLevel(user.xp) : { progress: 0 }
  const pct = Math.round(progress * 100)

  return (
    <div className="shrink-0">
      <header
        className="h-14 flex items-center px-4 gap-3"
        style={{
          background: 'rgba(15,12,41,0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--color-surface-border)',
        }}
      >
        {/* Logo */}
        <Link href="/" className="shrink-0 flex items-center gap-1.5">
          <span className="text-lg select-none">🎵</span>
          <span className="font-black text-base text-gradient-primary tracking-tight hidden xs:block">
            LyricLang
          </span>
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right: hearts + streak + avatar */}
        {user && (
          <div className="flex items-center gap-3 shrink-0">
            <HeartCounter hearts={user.hearts} />
            <StreakBadge streak={user.streak} size="sm" />
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
              style={{ background: 'var(--color-primary)', color: '#F0EDFF' }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </header>

      {/* Glowing XP progress bar — 4px below navbar */}
      {user && (
        <div
          className="h-[3px] w-full shrink-0"
          style={{ background: 'var(--color-surface-border)' }}
        >
          <div
            className="xp-glow-bar h-full"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  )
}
