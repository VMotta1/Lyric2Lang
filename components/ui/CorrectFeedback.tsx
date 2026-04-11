'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============================================================
// CorrectFeedback
// - Green flash overlay (opacity 0→0.3→0 over 300ms)
// - Floating "+{xp} XP" text that rises and fades
// - Combo banner at combo ≥ 3 with color escalation
// ============================================================

interface Props {
  xp: number
  combo: number
  visible: boolean
  onDone: () => void
}

function comboStyle(combo: number): { label: string; color: string } {
  if (combo >= 10) return { label: `COMBO x${combo}!`, color: 'var(--color-danger)' }
  if (combo >= 5)  return { label: `COMBO x${combo}!`, color: '#F97316' } // orange
  return                  { label: `COMBO x${combo}!`, color: 'var(--color-xp)' }
}

export default function CorrectFeedback({ xp, combo, visible, onDone }: Props) {
  // Auto-dismiss after animation completes
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(onDone, 900)
    return () => clearTimeout(t)
  }, [visible, onDone])

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Green flash overlay */}
          <motion.div
            className="fixed inset-0 pointer-events-none z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.25, 0] }}
            transition={{ duration: 0.35, times: [0, 0.4, 1] }}
            style={{ background: 'var(--color-accent)' }}
          />

          {/* Floating +XP */}
          <motion.div
            className="fixed top-1/3 left-0 right-0 flex justify-center pointer-events-none z-50"
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -70, scale: 1.4 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          >
            <span
              className="text-3xl font-black"
              style={{ color: 'var(--color-xp)', textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}
            >
              +{xp} XP
            </span>
          </motion.div>

          {/* Combo banner — only shows at combo ≥ 3 */}
          {combo >= 3 && (
            <motion.div
              className="fixed top-[42%] left-0 right-0 flex justify-center pointer-events-none z-50"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1, 0.8] }}
              transition={{ duration: 0.85, times: [0, 0.25, 0.6, 1] }}
            >
              <span
                className="text-lg font-black tracking-wide"
                style={{
                  color: comboStyle(combo).color,
                  textShadow: '0 2px 8px rgba(0,0,0,0.5)',
                }}
              >
                {comboStyle(combo).label}
              </span>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  )
}
