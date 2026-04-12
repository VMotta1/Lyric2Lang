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
            className="relative flex flex-col items-center gap-4"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 14, stiffness: 280, delay: 0.12 }}
          >
            {/* Spinning star ring */}
            <motion.div
              className="absolute"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              style={{ fontSize: '5rem', opacity: 0.25, userSelect: 'none' }}
            >
              ✦ ✧ ✦ ✧ ✦ ✧
            </motion.div>

            <motion.span
              className="text-7xl relative z-10"
              animate={{ rotate: [-8, 8, -8], scale: [1, 1.1, 1] }}
              transition={{ duration: 0.6, repeat: 3 }}
            >
              🏆
            </motion.span>

            <p
              className="text-base font-bold tracking-widest uppercase"
              style={{ color: 'var(--color-primary-light)', letterSpacing: '0.15em' }}
            >
              Level Up!
            </p>

            <motion.div
              className="rounded-full px-10 py-4"
              animate={{ boxShadow: ['0 0 30px rgba(124,58,237,0.7)', '0 0 60px rgba(124,58,237,0.9)', '0 0 30px rgba(124,58,237,0.7)'] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{
                background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
              }}
            >
              <span className="text-4xl font-black text-white">Level {level}</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm"
              style={{ color: 'rgba(255,255,255,0.6)' }}
            >
              Keep it up! 🔥
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
