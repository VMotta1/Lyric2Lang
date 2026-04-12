'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

// ============================================================
// BottomNav — Reform transformation
// SVG icons, deep navy bg with blur, purple active indicator,
// smooth layout animation on active tab change.
// ============================================================

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function LearnIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 19V6l12-3v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}

function RankingIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 21H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h4" />
      <path d="M14 21h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4" />
      <path d="M8 21V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12" />
    </svg>
  )
}

function ProfileIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

const TABS = [
  { href: '/',            label: 'Home',    Icon: HomeIcon },
  { href: '/library',     label: 'Learn',   Icon: LearnIcon },
  { href: '/leaderboard', label: 'Ranking', Icon: RankingIcon },
  { href: '/profile',     label: 'Profile', Icon: ProfileIcon },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="h-16 shrink-0 flex items-center justify-around px-2"
      style={{
        background: 'rgba(15,12,41,0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--color-surface-border)',
      }}
    >
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href || (href !== '/' && pathname.startsWith(href))
        return (
          <motion.div key={href} whileTap={{ scale: 0.88 }} className="flex-1 flex justify-center">
            <Link
              href={href}
              className="relative flex flex-col items-center gap-0.5 min-w-[52px] min-h-[44px] justify-center rounded-xl px-2 transition-colors duration-150"
            >
              {/* Active background pill */}
              {active && (
                <motion.div
                  layoutId="bottomnav-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: 'rgba(124,58,237,0.18)' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}

              {/* SVG icon */}
              <span
                className="relative z-10 transition-colors duration-150"
                style={{ color: active ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}
              >
                <Icon active={active} />
              </span>

              {/* Label */}
              <span
                className="relative z-10 text-[10px] font-bold transition-colors duration-150"
                style={{ color: active ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}
              >
                {label}
              </span>

              {/* Active dot */}
              {active && (
                <motion.div
                  layoutId="bottomnav-dot"
                  className="absolute -bottom-0.5 w-1 h-1 rounded-full"
                  style={{ background: 'var(--color-primary-light)' }}
                />
              )}
            </Link>
          </motion.div>
        )
      })}
    </nav>
  )
}
