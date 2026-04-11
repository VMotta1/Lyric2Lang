'use client'

import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// ComboMultiplier
// Shows the active multiplier badge when combo >= 3.
// Used inside ExerciseOverlay header.
// ============================================================

interface Props {
  combo: number
}

function getMultiplier(combo: number): string {
  if (combo >= 10) return '3x'
  if (combo >= 5)  return '2x'
  if (combo >= 3)  return '1.5x'
  return ''
}

function getColor(combo: number): string {
  if (combo >= 10) return 'var(--color-danger)'
  if (combo >= 5)  return '#F97316'
  return 'var(--color-xp)'
}

export default function ComboMultiplier({ combo }: Props) {
  const multiplier = getMultiplier(combo)

  return (
    <AnimatePresence>
      {multiplier && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="flex items-center gap-1 rounded-full px-2 py-1"
          style={{ background: getColor(combo), color: '#fff' }}
        >
          <span className="text-xs">⚡</span>
          <span className="text-xs font-bold">{multiplier}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
