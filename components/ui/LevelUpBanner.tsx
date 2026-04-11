'use client'

import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// LevelUpBanner
// Full-screen celebratory flash when user reaches a new level.
// Auto-dismisses after 2.5s.
// ============================================================

interface Props {
  level: number
  visible: boolean
  onDone: () => void
}

export default function LevelUpBanner({ level, visible, onDone }: Props) {
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onAnimationComplete={() => {
            setTimeout(onDone, 2200)
          }}
        >
          {/* Background flash */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.7, 0.5] }}
            transition={{ duration: 0.5 }}
            style={{ background: 'radial-gradient(circle, var(--color-primary) 0%, var(--color-surface) 100%)' }}
          />

          {/* Content */}
          <motion.div
            className="relative flex flex-col items-center gap-3"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 300, delay: 0.1 }}
          >
            <span className="text-6xl">🎉</span>
            <p className="text-lg font-semibold" style={{ color: 'rgba(255,255,255,0.8)' }}>
              Level Up!
            </p>
            <div
              className="rounded-full px-8 py-3 text-4xl font-black"
              style={{ background: 'var(--color-primary)', color: '#fff',
                boxShadow: '0 0 40px rgba(124,58,237,0.8)' }}
            >
              Level {level}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
