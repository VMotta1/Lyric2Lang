'use client'

import { motion } from 'framer-motion'
import { getXPToNextLevel, getLevelFromXP } from '@/lib/xp'

// ============================================================
// XPBar — Reform transformation
// thin: glowing purple fill with ease-out 600ms animation
// full: standard profile bar with level label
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
        <span className="text-xs font-bold shrink-0" style={{ color: '#F59E0B' }}>
          Lv{level}
        </span>
        <div
          className="flex-1 h-1.5 rounded-full overflow-hidden"
          style={{ background: 'var(--color-surface-border)' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(to right, #7C3AED, #A78BFA)',
              boxShadow: '0 0 6px rgba(124,58,237,0.6)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
    )
  }

  // Full variant — profile page
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold" style={{ color: '#F59E0B' }}>Level {level}</span>
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {current} / {needed} XP
        </span>
      </div>
      <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-border)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(to right, #7C3AED, #A78BFA)',
            boxShadow: '0 0 8px rgba(124,58,237,0.5)',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.round(progress * 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
