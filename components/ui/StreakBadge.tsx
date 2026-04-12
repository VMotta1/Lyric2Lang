'use client'

import { motion } from 'framer-motion'

// ============================================================
// StreakBadge
// Fire icon + day count. Used in Navbar and Dashboard.
// ============================================================

interface Props {
  streak: number
  size?: 'sm' | 'md'
}

export default function StreakBadge({ streak, size = 'sm' }: Props) {
  if (streak === 0) return null

  return (
    <div className="flex items-center gap-0.5">
      <motion.span
        className={size === 'sm' ? 'text-base' : 'text-2xl'}
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        🔥
      </motion.span>
      <span
        className={`font-black stat-num ${size === 'sm' ? 'text-sm' : 'text-xl'}`}
        style={{ color: 'var(--color-xp)' }}
      >
        {streak}
      </span>
    </div>
  )
}
