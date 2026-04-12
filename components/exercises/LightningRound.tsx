'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { LightningRoundExercise } from '@/types'

// ============================================================
// LightningRound
// Full-screen takeover. 30-second countdown.
// One word pair at a time — tap correct translation from 2 options.
// Score counter increments in real time.
// Timer hits 0 → summary screen → auto-submits.
// ============================================================

interface Props {
  exercise: LightningRoundExercise
  onSubmit: (answer: string) => void
}

export default function LightningRound({ exercise, onSubmit }: Props) {
  const { pairs, duration = 30 } = exercise

  const [timeLeft, setTimeLeft]     = useState(duration)
  const [score, setScore]           = useState(0)
  const [pairIndex, setPairIndex]   = useState(0)
  const [showResult, setShowResult] = useState<'correct' | 'wrong' | null>(null)
  const [done, setDone]             = useState(false)
  const submitted                   = useRef(false)

  // Start with deterministic wrong options, shuffle after mount
  const [wrongOptions, setWrongOptions] = useState<string[]>(
    pairs.map(() => 'none')
  )

  useEffect(() => {
    setWrongOptions(
      pairs.map((pair, i) => {
        const others = pairs.filter((_, j) => j !== i).map(p => p.target)
        return others[Math.floor(Math.random() * others.length)] ?? 'none'
      })
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Countdown timer ─────────────────────────────────────────
  useEffect(() => {
    if (done) return
    if (timeLeft <= 0) {
      endRound()
      return
    }
    const t = setTimeout(() => setTimeLeft(n => n - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, done])

  function endRound() {
    if (submitted.current) return
    submitted.current = true
    setDone(true)
    setTimeout(() => onSubmit(String(score)), 2000)
  }

  function handleAnswer(isCorrect: boolean) {
    if (done || showResult) return

    setShowResult(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) setScore(n => n + 1)

    setTimeout(() => {
      setShowResult(null)
      const next = pairIndex + 1
      if (next >= pairs.length) {
        endRound()
      } else {
        setPairIndex(next)
      }
    }, 400)
  }

  const currentPair    = pairs[pairIndex]
  const wrongOption    = wrongOptions[pairIndex]
  const timePercent    = (timeLeft / duration) * 100

  // Options derived from wrongOptions — recomputed when wrongOptions updates after mount
  const options = pairs.map((pair, i) => {
    const opts = [pair.target, wrongOptions[i] ?? 'none']
    return opts
  })

  // ── Done screen ──────────────────────────────────────────────
  if (done) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-8">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl"
        >
          ⚡
        </motion.div>
        <div className="text-center">
          <p className="text-4xl font-bold" style={{ color: 'var(--color-xp)' }}>{score}</p>
          <p className="text-base mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            words in {duration}s!
          </p>
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          +{score * 5} XP earned
        </p>
      </div>
    )
  }

  // ── Active round ─────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Header: timer + score */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">⚡</span>
          <span className="text-lg font-bold" style={{ color: 'var(--color-xp)' }}>
            Lightning Round
          </span>
        </div>
        <span
          className="text-2xl font-bold tabular-nums"
          style={{ color: timeLeft <= 5 ? 'var(--color-danger)' : 'var(--color-text-primary)' }}
        >
          {timeLeft}s
        </span>
      </div>

      {/* Circular-ish progress bar (simple linear for mobile) */}
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-border)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: timeLeft <= 5 ? 'var(--color-danger)' : 'var(--color-accent)' }}
          animate={{ width: `${timePercent}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Score */}
      <div className="text-center">
        <span className="text-4xl font-bold" style={{ color: 'var(--color-xp)' }}>{score}</span>
        <span className="text-sm ml-2" style={{ color: 'var(--color-text-muted)' }}>correct</span>
      </div>

      {/* Current pair */}
      <AnimatePresence mode="wait">
        <motion.div
          key={pairIndex}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col gap-4"
        >
          {/* Source word */}
          <div
            className="rounded-2xl p-5 text-center"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
          >
            <p className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {currentPair?.source}
            </p>
          </div>

          {/* Two options */}
          <div className="grid grid-cols-2 gap-3">
            {(options[pairIndex] ?? [currentPair?.target, wrongOption]).map((opt, i) => {
              const isCorrectOpt = opt === currentPair?.target
              let bg = 'var(--color-surface-card)'
              if (showResult === 'correct' && isCorrectOpt) bg = 'var(--color-accent)'
              if (showResult === 'wrong'   && isCorrectOpt) bg = 'var(--color-accent)'
              if (showResult === 'wrong'   && !isCorrectOpt) bg = 'var(--color-danger)'

              const glowColor = showResult === 'correct' && isCorrectOpt
                ? '0 0 0 3px rgba(16,185,129,0.35)'
                : showResult === 'wrong' && isCorrectOpt
                ? '0 0 0 3px rgba(16,185,129,0.35)'
                : showResult === 'wrong' && !isCorrectOpt
                ? '0 0 0 3px rgba(239,68,68,0.35)'
                : 'none'
              return (
                <motion.button
                  key={`${opt}-${i}`}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleAnswer(isCorrectOpt)}
                  className="rounded-xl py-5 text-base font-semibold min-h-[64px]"
                  style={{
                    background: bg,
                    color: '#fff',
                    border: '1px solid var(--color-surface-border)',
                    boxShadow: glowColor,
                    transition: 'background 0.15s, box-shadow 0.15s',
                  }}
                >
                  {opt}
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex justify-center gap-1.5 flex-wrap">
        {pairs.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{
              background: i < pairIndex
                ? 'var(--color-accent)'
                : i === pairIndex
                ? 'var(--color-xp)'
                : 'var(--color-surface-border)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
