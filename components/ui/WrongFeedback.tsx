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

          {/* Correct answer banner */}
          <motion.div
            className="fixed bottom-48 left-4 right-4 z-50 pointer-events-none"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
          >
            <div
              className="rounded-2xl p-4 text-center"
              style={{ background: 'var(--color-danger-dark)', border: '1px solid var(--color-danger)' }}
            >
              <p className="text-xs mb-1" style={{ color: 'var(--color-danger-light)' }}>
                Correct answer
              </p>
              <p className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {correctAnswer}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
