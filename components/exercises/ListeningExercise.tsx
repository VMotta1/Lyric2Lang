'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type { ListeningExercise as ListeningExerciseType } from '@/types'

// ============================================================
// ListeningExercise
// "What does this line mean?" header.
// Large speaker button replays the audio clip (max 3 times).
// 2x2 option grid — same feedback pattern as FillInBlank.
// Audio is played via the YouTube player seeking to the clip
// timestamp. Since we can't directly control the iframe from
// here, we use a callback prop.
// ============================================================

interface Props {
  exercise: ListeningExerciseType
  onSubmit: (answer: string) => void
  onReplayAudio: () => void  // tells game engine to seek + play the clip
}

export default function ListeningExercise({ exercise, onSubmit, onReplayAudio }: Props) {
  const { options, correctOption } = exercise
  const [selected, setSelected]   = useState<string | null>(null)
  const [replaysLeft, setReplaysLeft] = useState(3)

  const [shuffledOptions, setShuffledOptions] = useState<string[]>(options)
  useEffect(() => {
    setShuffledOptions(prev => [...prev].sort(() => Math.random() - 0.5))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleReplay() {
    if (replaysLeft <= 0) return
    setReplaysLeft(n => n - 1)
    onReplayAudio()
  }

  function handleSelect(option: string) {
    if (selected) return
    setSelected(option)
    setTimeout(() => onSubmit(option), 1000)
  }

  function getOptionStyle(option: string): React.CSSProperties {
    if (!selected) {
      return {
        background: 'var(--color-surface-card)', color: 'var(--color-text-primary)',
        border: '1px solid var(--color-surface-border)',
      }
    }
    const isCorrect  = option === correctOption
    const isSelected = option === selected
    if (isCorrect)  return {
      background: 'var(--color-accent)', color: '#fff',
      border: '1px solid var(--color-accent-light)',
      boxShadow: '0 0 0 3px rgba(16,185,129,0.3)',
    }
    if (isSelected) return {
      background: 'var(--color-danger)', color: '#fff',
      border: '1px solid var(--color-danger-light)',
      boxShadow: '0 0 0 3px rgba(239,68,68,0.3)',
    }
    return { background: 'var(--color-surface-card)', color: 'var(--color-text-primary)', opacity: 0.35 }
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-base font-semibold text-center" style={{ color: 'var(--color-text-primary)' }}>
        What does this line mean?
      </p>

      {/* Speaker button */}
      <div className="flex flex-col items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={handleReplay}
          disabled={replaysLeft <= 0}
          className="w-20 h-20 rounded-full flex items-center justify-center transition-all"
          style={{
            background: replaysLeft > 0
              ? 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
              : 'var(--color-surface-border)',
            opacity: replaysLeft > 0 ? 1 : 0.5,
            boxShadow: replaysLeft > 0 ? '0 4px 20px rgba(124,58,237,0.45)' : 'none',
          }}
        >
          <span className="text-4xl">🔊</span>
        </motion.button>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {replaysLeft > 0 ? `${replaysLeft} replay${replaysLeft !== 1 ? 's' : ''} left` : 'No replays left'}
        </p>
      </div>

      {/* 2x2 option grid */}
      <div className="grid grid-cols-2 gap-3">
        {shuffledOptions.map((option) => (
          <motion.button
            key={option}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSelect(option)}
            disabled={!!selected}
            className="rounded-xl py-4 px-3 text-sm font-medium min-h-[56px] transition-colors"
            style={getOptionStyle(option)}
          >
            {option}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
