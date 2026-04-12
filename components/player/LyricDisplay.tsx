'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { LyricLine } from '@/types'

// ============================================================
// LyricDisplay — Apple Music style
// Unified element per line so CSS transitions fire on state changes:
//   active→past: fontSize 32→16, opacity 1→0.35, no re-mount
//   upcoming→active: fontSize 22→32, opacity 0.55→1
// onScrollChange: notifies parent of scroll direction for header hide/show
// ============================================================

interface LyricDisplayProps {
  lines: LyricLine[]
  currentLineIndex: number
  targetLang: string
  onReplayLine: (lineIndex: number) => void
  onScrollChange?: (scrollingDown: boolean) => void
}

const UPCOMING_SIZES: Record<number, { fs: number; opacity: number; blur: number; weight: number }> = {
  1: { fs: 22, opacity: 0.55, blur: 0,   weight: 500 },
  2: { fs: 20, opacity: 0.35, blur: 0.5, weight: 400 },
  3: { fs: 18, opacity: 0.20, blur: 1,   weight: 400 },
}

export default function LyricDisplay({
  lines,
  currentLineIndex,
  targetLang,
  onReplayLine,
  onScrollChange,
}: LyricDisplayProps) {
  const activeRef    = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const lastScrollY  = useRef(0)
  const [showTranslation, setShowTranslation] = useState(true)
  const [translationVisible, setTranslationVisible] = useState(false)

  // Fade translation in 150ms after line becomes active
  useEffect(() => {
    setTranslationVisible(false)
    const t = setTimeout(() => setTranslationVisible(true), 150)
    return () => clearTimeout(t)
  }, [currentLineIndex])

  // Smooth scroll: active line at ~35% from top
  useEffect(() => {
    if (!activeRef.current || !containerRef.current) return
    const container = containerRef.current
    const el        = activeRef.current
    const targetTop = el.offsetTop - container.clientHeight * 0.35
    container.scrollTo({ top: targetTop, behavior: 'smooth' })
  }, [currentLineIndex])

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const current = e.currentTarget.scrollTop
    const isDown  = current > lastScrollY.current + 4   // 4px threshold avoids micro-jitter
    const isUp    = current < lastScrollY.current - 4
    if (isDown || isUp) {
      onScrollChange?.(isDown)
      lastScrollY.current = current
    }
  }, [onScrollChange])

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
      {/* Top fade mask */}
      <div
        className="absolute top-0 left-0 right-0 z-10 pointer-events-none h-12"
        style={{ background: 'linear-gradient(to bottom, rgba(15,12,41,0.95), transparent)' }}
      />
      {/* Bottom fade mask */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none h-20"
        style={{ background: 'linear-gradient(to top, rgba(15,12,41,0.95), transparent)' }}
      />

      {/* Translation toggle */}
      <button
        onClick={() => setShowTranslation(t => !t)}
        className="absolute top-2 right-3 z-20 text-xs rounded-full px-2.5 py-1 transition-all duration-150"
        style={{
          background: showTranslation ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.08)',
          color: showTranslation ? 'var(--color-primary-light)' : 'var(--color-text-muted)',
          border: showTranslation ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(255,255,255,0.1)',
        }}
        aria-label="Toggle translations"
      >
        T
      </button>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-5 py-8 flex flex-col gap-5 no-scrollbar"
        style={{ overscrollBehavior: 'contain' }}
      >
        {lines.map((line, i) => {
          const isActive = i === currentLineIndex
          const isPast   = i < currentLineIndex
          const dist     = i - currentLineIndex   // positive = upcoming

          // ── Compute visual properties based on position ──────
          let fontSize   = 16
          let opacity    = 0.10
          let blur       = 1.5
          let fontWeight = 400
          let color      = 'var(--color-text-muted)'
          let showBorder = false

          if (isActive) {
            fontSize   = 32
            opacity    = 1
            blur       = 0
            fontWeight = 700
            color      = '#F0EDFF'
            showBorder = true
          } else if (isPast) {
            const fadeDist = Math.abs(i - currentLineIndex)
            fontSize   = 16
            opacity    = Math.max(0.12, 0.35 - fadeDist * 0.06)
            blur       = 0
            fontWeight = 400
            color      = 'var(--color-text-secondary)'
          } else {
            const s = dist <= 3 ? UPCOMING_SIZES[dist] : { fs: 16, opacity: 0.10, blur: 1.5, weight: 400 }
            fontSize   = s.fs
            opacity    = s.opacity
            blur       = s.blur
            fontWeight = s.weight
          }

          if (opacity < 0.08) return null

          const translation = line.translation[targetLang as keyof typeof line.translation]

          return (
            <motion.div
              key={i}
              ref={isActive ? activeRef : undefined}
              whileTap={isPast ? { scale: 0.97 } : undefined}
              onClick={isPast ? () => onReplayLine(i) : undefined}
              className="pl-4 flex flex-col gap-1"
              style={{
                cursor: isPast ? 'pointer' : 'default',
                borderLeft: showBorder
                  ? '3px solid var(--color-primary-light)'
                  : '3px solid transparent',
                transition: 'border-color 0.3s ease, opacity 0.3s ease',
                opacity,
                filter: blur > 0 ? `blur(${blur}px)` : undefined,
              }}
            >
              {/* Line text */}
              <div className="flex items-start gap-2">
                {isActive && (
                  <span
                    className="text-xs mt-1 shrink-0"
                    style={{ color: 'var(--color-primary-light)' }}
                  >
                    ▶
                  </span>
                )}
                <p
                  style={{
                    fontSize,
                    fontWeight,
                    color,
                    lineHeight: 1.4,
                    textShadow: isActive ? '0 0 40px rgba(255,255,255,0.15)' : 'none',
                    letterSpacing: isActive ? '-0.01em' : 'normal',
                    transition: 'font-size 0.3s ease, color 0.3s ease, font-weight 0.3s ease, text-shadow 0.3s ease',
                  }}
                >
                  {line.text}
                </p>
              </div>

              {/* Translation — only on active line */}
              {isActive && showTranslation && translation && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: translationVisible ? 0.8 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-base pl-5"
                  style={{ color: 'var(--color-primary-light)' }}
                >
                  {translation}
                </motion.p>
              )}
            </motion.div>
          )
        })}

        {/* Bottom padding so last line can scroll into position */}
        <div className="h-40 shrink-0" />
      </div>
    </div>
  )
}
