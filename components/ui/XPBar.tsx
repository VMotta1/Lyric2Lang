'use client'

import { motion } from 'framer-motion'
import { getXPToNextLevel, getLevelFromXP } from '@/lib/xp'

// ============================================================
// XPBar
// Animated fill bar showing progress to next level.
// Used in Navbar (thin) and Profile page (full).
// ============================================================

interface Props {
  xp: number
  variant?: 'thin' | 'full'
}

export default function XPBar({ xp, variant = 'thin' }: Props) {
  const { progress, current, needed } = getXPToNextLevel(xp)
  const level = getLevelFromXP(xp)

  if (variant === 'thin') {
    return (
      <div className="flex items-center gap-2 flex-1">
        <span className="text-xs font-bold shrink-0" style={{ color: 'var(--color-xp)' }}>
          Lv{level}
        </span>
        <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-border)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--color-xp)' }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
    )
  }

  // Full variant — used on profile page
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold" style={{ color: 'var(--color-xp)' }}>Level {level}</span>
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {current} / {needed} XP
        </span>
      </div>
      <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-border)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'var(--color-xp)' }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.round(progress * 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
