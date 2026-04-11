'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// ============================================================
// BottomNav
// Mobile bottom navigation: Home, Learn, Leaderboard, Profile.
// Active tab highlighted in primary color.
// ============================================================

const TABS = [
  { href: '/',             label: 'Home',      icon: '🏠' },
  { href: '/library',      label: 'Learn',     icon: '🎵' },
  { href: '/leaderboard',  label: 'Ranking',   icon: '🏆' },
  { href: '/profile',      label: 'Profile',   icon: '👤' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="h-16 shrink-0 flex items-center justify-around px-2"
      style={{
        background: 'var(--color-surface-card)',
        borderTop: '1px solid var(--color-surface-border)',
      }}
    >
      {TABS.map(tab => {
        const active = pathname === tab.href || (tab.href !== '/' && pathname.startsWith(tab.href))
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex flex-col items-center gap-0.5 min-w-[56px] min-h-[44px] justify-center rounded-xl transition-opacity active:opacity-60"
          >
            <span className="text-xl">{tab.icon}</span>
            <span
              className="text-[10px] font-medium"
              style={{ color: active ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}
            >
              {tab.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
