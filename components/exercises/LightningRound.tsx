'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { LightningRoundExercise } from '@/types'

// ============================================================
// LightningRound — Reform transformation
// Full-bleed cycling purple-indigo gradient background
// SVG circular countdown ring (green→amber→red)
// Huge score counter with scale pop on increment
// Word pairs slide in from right, exit left
// Correct answer → brief green flash over full screen
// ============================================================

interface Props {
  exercise: LightningRoundExercise
  onSubmit: (answer: string | string[]) => void
}

// SVG circle stroke circumference for r=45: 2π×45 ≈ 283
const CIRC = 283

export default function LightningRound({ exercise, onSubmit }: Props) {
  const { pairs, duration = 30 } = exercise

  const [timeLeft, setTimeLeft]     = useState(duration)
  const [score, setScore]           = useState(0)
  const [pairIndex, setPairIndex]   = useState(0)
  const [showResult, setShowResult] = useState<'correct' | 'wrong' | null>(null)
  const [done, setDone]             = useState(false)
  const [flashCorrect, setFlashCorrect] = useState(false)
  const [scorePopped, setScorePopped]   = useState(false)
  const submitted = useRef(false)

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

  useEffect(() => {
    if (done) return
    if (timeLeft <= 0) { endRound(); return }
    const t = setTimeout(() => setTimeLeft(n => n - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, done]) // eslint-disable-line react-hooks/exhaustive-deps

  function endRound() {
    if (submitted.current) return
    submitted.current = true
    setDone(true)
    setTimeout(() => onSubmit(String(score)), 2000)
  }

  function handleAnswer(isCorrect: boolean) {
    if (done || showResult) return

    setShowResult(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) {
      setScore(n => n + 1)
      setFlashCorrect(true)
      setScorePopped(true)
      setTimeout(() => setFlashCorrect(false), 400)
      setTimeout(() => setScorePopped(false), 200)
    }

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

  const currentPair = pairs[pairIndex]
  const timePercent = timeLeft / duration
  // Stroke offset: 0 = full circle, CIRC = empty
  const strokeOffset = CIRC * (1 - timePercent)

  // Ring color: green > 60%, amber 30-60%, red < 30%
  const ringColor = timePercent > 0.6 ? '#10B981'
    : timePercent > 0.3 ? '#F59E0B'
    : '#EF4444'

  const options = pairs.map((pair, i) => {
    const opts = [pair.target, wrongOptions[i] ?? 'none']
    return opts
  })

  // ── Done screen ─────────────────────────────────────────────
  if (done) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-6 py-8 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, #4C1D95 0%, #312E81 100%)',
          backgroundSize: '200% 200%',
          animation: 'var(--animate-gradient-cycle)',
          margin: '-1.25rem',
          padding: '2rem',
        }}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          className="text-6xl"
        >
          ⚡
        </motion.div>
        <div className="text-center">
          <p className="text-5xl font-black" style={{ color: '#F59E0B' }}>{score}</p>
          <p className="text-base mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
            words in {duration}s!
          </p>
        </div>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
          +{score * 5} XP earned
        </p>
      </div>
    )
  }

  // ── Active round ─────────────────────────────────────────────
  return (
    <div
      className="relative flex flex-col gap-5 rounded-2xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #4C1D95 0%, #312E81 100%)',
        backgroundSize: '200% 200%',
        animation: 'var(--animate-gradient-cycle)',
        margin: '-1.25rem',
        padding: '1.25rem',
        minHeight: 380,
      }}
    >
      {/* Correct answer full-screen green flash */}
      <AnimatePresence>
        {flashCorrect && (
          <motion.div
            initial={{ opacity: 0.3 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 pointer-events-none"
            style={{ background: '#10B981', zIndex: 1 }}
          />
        )}
      </AnimatePresence>

      {/* Header: circular timer + score */}
      <div className="relative z-10 flex items-center justify-between">
        {/* SVG circular countdown */}
        <div className="relative w-16 h-16">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            {/* Track */}
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
            />
            {/* Progress */}
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={strokeOffset}
              style={{ transition: 'stroke-dashoffset 0.8s linear, stroke 300ms' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="text-lg font-black tabular-nums"
              style={{ color: ringColor, transition: 'color 300ms' }}
            >
              {timeLeft}
            </span>
          </div>
        </div>

        {/* Lightning title */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <span className="text-base font-bold text-white">Lightning Round</span>
        </div>

        {/* Score */}
        <motion.div
          animate={{ scale: scorePopped ? 1.25 : 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="text-center"
        >
          <p className="text-4xl font-black" style={{ color: '#F59E0B' }}>{score}</p>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>correct</p>
        </motion.div>
      </div>

      {/* Word pair — slides in from right */}
      <div className="relative z-10 flex-1 flex flex-col gap-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={pairIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="flex flex-col gap-4"
          >
            {/* Source word */}
            <div
              className="rounded-2xl p-5 text-center"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <p className="text-2xl font-bold text-white">{currentPair?.source}</p>
            </div>

            {/* Two options */}
            <div className="grid grid-cols-2 gap-3">
              {(options[pairIndex] ?? [currentPair?.target, wrongOptions[pairIndex]]).map((opt, i) => {
                const isCorrectOpt = opt === currentPair?.target
                let bg = 'rgba(255,255,255,0.08)'
                let border = '1px solid rgba(255,255,255,0.15)'
                let shadow = 'none'

                if (showResult === 'correct' && isCorrectOpt) {
                  bg = 'rgba(16,185,129,0.3)'; border = '1px solid #10B981'; shadow = '0 0 20px rgba(16,185,129,0.3)'
                }
                if (showResult === 'wrong' && isCorrectOpt) {
                  bg = 'rgba(16,185,129,0.3)'; border = '1px solid #10B981'; shadow = '0 0 20px rgba(16,185,129,0.3)'
                }
                if (showResult === 'wrong' && !isCorrectOpt) {
                  bg = 'rgba(239,68,68,0.3)'; border = '1px solid #EF4444'; shadow = '0 0 20px rgba(239,68,68,0.3)'
                }

                return (
                  <motion.button
                    key={`${opt}-${i}`}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAnswer(isCorrectOpt)}
                    className="rounded-xl py-5 text-base font-semibold text-white"
                    style={{
                      background: bg,
                      border,
                      boxShadow: shadow,
                      minHeight: 64,
                      transition: 'background 0.15s, border-color 0.15s, box-shadow 0.15s',
                    }}
                  >
                    {opt}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="relative z-10 flex justify-center gap-1.5 flex-wrap">
        {pairs.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{
              background: i < pairIndex
                ? '#10B981'
                : i === pairIndex
                ? '#F59E0B'
                : 'rgba(255,255,255,0.2)',
              transition: 'background 0.2s',
            }}
          />
        ))}
      </div>
    </div>
  )
}
