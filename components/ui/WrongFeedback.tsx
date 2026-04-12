'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// WrongFeedback
// - Red flash overlay
// - Shake animation on the exercise card (via ref on ExerciseOverlay)
// - Shows correct answer briefly before dismissing
// ============================================================

interface Props {
  visible: boolean
  correctAnswer: string
  onDone: () => void
}

export default function WrongFeedback({ visible, correctAnswer, onDone }: Props) {
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(onDone, 1200)
    return () => clearTimeout(t)
  }, [visible, onDone])

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Red flash overlay */}
          <motion.div
            className="fixed inset-0 pointer-events-none z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.25, 0] }}
            transition={{ duration: 0.35, times: [0, 0.4, 1] }}
            style={{ background: 'var(--color-danger)' }}
          />

          {/* ✗ icon pop */}
          <motion.div
            className="fixed top-1/3 left-0 right-0 flex justify-center pointer-events-none z-50"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.3, 1.1, 0.9] }}
            transition={{ duration: 0.8, times: [0, 0.2, 0.6, 1] }}
          >
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                background: 'var(--color-danger)',
                boxShadow: '0 4px 20px rgba(239,68,68,0.5)',
              }}
            >
              <span className="text-2xl font-black text-white">✕</span>
            </div>
          </motion.div>

          {/* Correct answer banner */}
          <motion.div
            className="fixed bottom-48 left-4 right-4 z-50 pointer-events-none"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div
              className="rounded-2xl p-4"
              style={{
                background: 'var(--color-danger-dark)',
                border: '2px solid var(--color-danger)',
                boxShadow: '0 4px 24px rgba(239,68,68,0.3)',
              }}
            >
              <p className="section-label mb-1.5">Correct answer</p>
              <p className="text-base font-bold text-center" style={{ color: 'var(--color-text-primary)' }}>
                {correctAnswer}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
