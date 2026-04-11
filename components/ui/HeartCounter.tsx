'use client'

import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// HeartCounter
// 5 heart icons. Filled = remaining, dim = lost.
// Losing a heart triggers a brief shake animation.
// ============================================================

interface Props {
  hearts: number  // 0–5
  max?: number
}

export default function HeartCounter({ hearts, max = 5 }: Props) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < hearts
        return (
          <AnimatePresence key={i} mode="wait">
            <motion.span
              key={`heart-${i}-${filled}`}
              className="text-base leading-none"
              initial={!filled ? { scale: 1.3 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              style={{ opacity: filled ? 1 : 0.25 }}
            >
              ❤️
            </motion.span>
          </AnimatePresence>
        )
      })}
    </div>
  )
}
