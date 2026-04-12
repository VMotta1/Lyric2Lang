'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { FillBlankExercise } from '@/types'

// ============================================================
// FillInBlank
// Translation shown with ___ for blank word(s).
// 2x2 grid of options. Tap = immediate green/red feedback.
// Auto-advances after 1 second.
// ============================================================

interface Props {
  exercise: FillBlankExercise
  onSubmit: (answer: string) => void
}

export default function FillInBlank({ exercise, onSubmit }: Props) {
  const { displayText, options, answers } = exercise
  const [selected, setSelected] = useState<string | null>(null)

  const [shuffledOptions, setShuffledOptions] = useState<string[]>(options)
  useEffect(() => {
    setShuffledOptions(prev => [...prev].sort(() => Math.random() - 0.5))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSelect(option: string) {
    if (selected) return // already answered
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
    const isCorrect  = answers.includes(option)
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

  // Render displayText with ___ highlighted as a blank box
  const parts = displayText.split('___')

  return (
    <div className="flex flex-col gap-5">
      {/* Display text with blank highlighted */}
      <div
        className="rounded-xl p-4"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
      >
        <p className="text-base leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
          {parts.map((part, i) => (
            <span key={i}>
              {part}
              {i < parts.length - 1 && (
                <span
                  className="inline-block mx-1 px-3 rounded-lg font-bold min-w-[60px] text-center"
                  style={{
                    background: selected ? 'var(--color-accent-dark)' : 'var(--color-primary-dark)',
                    color: 'var(--color-text-primary)',
                    border: '2px solid var(--color-primary-light)',
                  }}
                >
                  {selected && answers.includes(selected) ? selected : selected ? answers[0] : '___'}
                </span>
              )}
            </span>
          ))}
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
