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

function getGlow(combo: number): string {
  if (combo >= 10) return '0 0 12px rgba(239,68,68,0.6)'
  if (combo >= 5)  return '0 0 12px rgba(249,115,22,0.6)'
  return '0 0 12px rgba(245,158,11,0.5)'
}

export default function ComboMultiplier({ combo }: Props) {
  const multiplier = getMultiplier(combo)

  return (
    <AnimatePresence>
      {multiplier && (
        <motion.div
          key={`combo-${combo}`}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.3, 1], opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 450, damping: 18 }}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
          style={{
            background: getColor(combo),
            color: '#fff',
            boxShadow: getGlow(combo),
          }}
        >
          <span className="text-sm">⚡</span>
          <span className="text-sm font-black">{multiplier}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
