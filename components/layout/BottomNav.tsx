'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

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
          <motion.div key={tab.href} whileTap={{ scale: 0.88 }} className="flex-1 flex justify-center">
            <Link
              href={tab.href}
              className="relative flex flex-col items-center gap-0.5 min-w-[52px] min-h-[44px] justify-center rounded-xl px-2"
            >
              {/* Active background pill */}
              {active && (
                <motion.div
                  layoutId="bottomnav-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: 'var(--color-primary)', opacity: 0.18 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className={`relative z-10 ${active ? 'text-xl' : 'text-lg'}`}
                style={{ filter: active ? 'none' : 'grayscale(0.3)' }}>
                {tab.icon}
              </span>
              <span
                className="relative z-10 text-[10px] font-bold"
                style={{ color: active ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}
              >
                {tab.label}
              </span>
            </Link>
          </motion.div>
        )
      })}
    </nav>
  )
}
