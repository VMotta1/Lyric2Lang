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

// Small offset positions for the particle burst chips
const PARTICLES = [
  { dx: -60, dy: -30, delay: 0 },
  { dx: 60,  dy: -30, delay: 0.04 },
  { dx: -30, dy: -65, delay: 0.08 },
  { dx: 30,  dy: -65, delay: 0.05 },
  { dx: -80, dy: -55, delay: 0.02 },
  { dx: 80,  dy: -55, delay: 0.06 },
]

export default function CorrectFeedback({ xp, combo, visible, onDone }: Props) {
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(onDone, 1000)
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
            animate={{ opacity: [0, 0.2, 0] }}
            transition={{ duration: 0.4, times: [0, 0.35, 1] }}
            style={{ background: 'var(--color-accent)' }}
          />

          {/* Main +XP badge — pops then rises */}
          <motion.div
            className="fixed top-1/3 left-0 right-0 flex justify-center pointer-events-none z-50"
            initial={{ opacity: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 1, 0], y: [0, -10, -55], scale: [0.6, 1.25, 1.1, 0.9] }}
            transition={{ duration: 0.95, times: [0, 0.2, 0.7, 1], ease: 'easeOut' }}
          >
            <div
              className="px-5 py-2 rounded-full"
              style={{
                background: 'var(--color-xp)',
                boxShadow: '0 4px 20px rgba(245,158,11,0.5)',
              }}
            >
              <span className="text-xl font-black" style={{ color: '#1a1000' }}>
                +{xp} XP
              </span>
            </div>
          </motion.div>

          {/* Particle burst chips */}
          {PARTICLES.map((p, i) => (
            <motion.div
              key={i}
              className="fixed top-1/3 left-1/2 pointer-events-none z-49"
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
              animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 1 }}
              transition={{ duration: 0.65, delay: p.delay, ease: 'easeOut' }}
            >
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: i % 2 === 0 ? 'var(--color-accent)' : 'var(--color-xp)' }}
              />
            </motion.div>
          ))}

          {/* Combo banner — pill at combo ≥ 3 */}
          {combo >= 3 && (
            <motion.div
              className="fixed top-[44%] left-0 right-0 flex justify-center pointer-events-none z-50"
              initial={{ opacity: 0, scale: 0.5, y: 8 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.15, 1.05, 0.9], y: [8, 0, 0, -8] }}
              transition={{ duration: 0.9, times: [0, 0.2, 0.65, 1], delay: 0.05 }}
            >
              <div
                className="flex items-center gap-2 rounded-full px-4 py-2"
                style={{
                  background: comboStyle(combo).color,
                  boxShadow: `0 4px 20px ${comboStyle(combo).color}66`,
                }}
              >
                <span className="text-base">🔥</span>
                <span className="text-base font-black tracking-wide" style={{ color: '#fff' }}>
                  {comboStyle(combo).label}
                </span>
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  )
}
