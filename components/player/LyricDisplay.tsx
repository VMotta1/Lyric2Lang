'use client'

import { useEffect, useRef } from 'react'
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
    <div
      className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-5"
      // Prevent scroll events from propagating to the page
      style={{ overscrollBehavior: 'contain' }}
    >
      {lines.map((line, i) => {
        const isActive   = i === currentLineIndex
        const isPast     = i < currentLineIndex
        const isUpcoming = i > currentLineIndex

        // ── Active line ──────────────────────────────────────
        if (isActive) {
          return (
            <div
              key={i}
              ref={activeRef}
              className="flex flex-col gap-1"
            >
              <p
                className="text-xl font-semibold leading-snug"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {line.text}
              </p>
              {line.translation[targetLang as keyof typeof line.translation] && (
                <p
                  className="text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {line.translation[targetLang as keyof typeof line.translation]}
                </p>
              )}
            </div>
          )
        }

        // ── Past lines — tappable to replay ──────────────────
        if (isPast) {
          return (
            <button
              key={i}
              onClick={() => onReplayLine(i)}
              className="flex flex-col gap-0.5 text-left active:opacity-60 transition-opacity"
              style={{ opacity: 0.5 }}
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
            </button>
          )
        }

        // ── Upcoming lines ────────────────────────────────────
        return (
          <div
            key={i}
            className="flex flex-col gap-0.5"
            style={{ opacity: 0.4 }}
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
  )
}
