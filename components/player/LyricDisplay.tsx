'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { LyricLine } from '@/types'

// ============================================================
// LyricDisplay
// Scrolling list of all lyric lines with active/past/upcoming
// visual states. Auto-scrolls to the active line.
//
// Visual hierarchy:
//   Active   — large, white, full opacity
//   Past     — smaller, muted purple, 50% opacity, tappable to replay
//   Upcoming — medium, muted gray, 40% opacity
// ============================================================

interface LyricDisplayProps {
  lines: LyricLine[]
  currentLineIndex: number
  targetLang: string
  onReplayLine: (lineIndex: number) => void
}

export default function LyricDisplay({
  lines,
  currentLineIndex,
  targetLang,
  onReplayLine,
}: LyricDisplayProps) {
  const activeRef = useRef<HTMLDivElement | null>(null)

  // Auto-scroll to active line whenever it changes
  useEffect(() => {
    activeRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [currentLineIndex])

  if (!lines.length) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Loading lyrics…
        </p>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      {/* Top gradient fade mask */}
      <div
        className="absolute top-0 left-0 right-0 z-10 pointer-events-none h-10"
        style={{ background: 'linear-gradient(to bottom, var(--color-surface), transparent)' }}
      />
      {/* Bottom gradient fade mask */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none h-16"
        style={{ background: 'linear-gradient(to top, var(--color-surface), transparent)' }}
      />

      <div
        className="h-full overflow-y-auto px-5 py-6 flex flex-col gap-5"
        style={{ overscrollBehavior: 'contain' }}
      >
        {lines.map((line, i) => {
          const isActive   = i === currentLineIndex
          const isPast     = i < currentLineIndex
          const distanceFromActive = Math.abs(i - currentLineIndex)

          // ── Active line ────────────────────────────────────
          if (isActive) {
            return (
              <motion.div
                key={i}
                ref={activeRef}
                initial={{ opacity: 0.6, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="flex flex-col gap-1 pl-3"
                style={{ borderLeft: '3px solid var(--color-primary-light)' }}
              >
                <p
                  className="text-xl font-bold leading-snug"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {line.text}
                </p>
                {line.translation[targetLang as keyof typeof line.translation] && (
                  <p
                    className="text-sm"
                    style={{ color: 'var(--color-primary-light)', opacity: 0.8 }}
                  >
                    {line.translation[targetLang as keyof typeof line.translation]}
                  </p>
                )}
              </motion.div>
            )
          }

          // ── Past lines — tappable to replay ──────────────
          if (isPast) {
            const opacity = Math.max(0.25, 0.55 - distanceFromActive * 0.06)
            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.97, opacity: 0.4 }}
                onClick={() => onReplayLine(i)}
                className="flex flex-col gap-0.5 text-left pl-3"
                style={{ opacity }}
              >
                <p
                  className="text-base leading-snug"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {line.text}
                </p>
                {line.translation[targetLang as keyof typeof line.translation] && (
                  <p
                    className="text-xs"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {line.translation[targetLang as keyof typeof line.translation]}
                  </p>
                )}
              </motion.button>
            )
          }

          // ── Upcoming lines ──────────────────────────────
          const upcomingOpacity = Math.max(0.15, 0.45 - distanceFromActive * 0.07)
          return (
            <div
              key={i}
              className="flex flex-col gap-0.5 pl-3"
              style={{ opacity: upcomingOpacity }}
            >
              <p
                className="text-base leading-snug"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {line.text}
              </p>
            </div>
          )
        })}

        {/* Bottom padding so last line can scroll to center */}
        <div className="h-40 shrink-0" />
      </div>
    </div>
  )
}
