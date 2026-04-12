'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { TranslateSentenceExercise } from '@/types'

// ============================================================
// TranslateSentence
// Source sentence shown at top (read-only).
// Answer area: tapped word tiles in order.
// Word bank below: shuffled tiles to tap.
// Tap tile in answer area → removes it back to bank.
// "Check" button validates order.
// ============================================================

interface Props {
  exercise: TranslateSentenceExercise
  onSubmit: (answer: string[]) => void
}

export default function TranslateSentence({ exercise, onSubmit }: Props) {
  const { sourceText, wordBank, correctOrder } = exercise

  const [answerWords, setAnswerWords] = useState<string[]>([])
  // Track which bank word indices are used (bank can have duplicates)
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set())
  const [checked, setChecked]         = useState(false)
  const [isCorrect, setIsCorrect]     = useState<boolean | null>(null)

  function tapBankWord(word: string, index: number) {
    if (usedIndices.has(index) || checked) return
    setAnswerWords(prev => [...prev, word])
    setUsedIndices(prev => new Set([...prev, index]))
  }

  function tapAnswerWord(answerIndex: number) {
    if (checked) return
    const word = answerWords[answerIndex]

    // Find the first bank index for this word that is currently used
    let bankIndexToFree = -1
    for (let i = 0; i < wordBank.length; i++) {
      if (wordBank[i] === word && usedIndices.has(i)) {
        bankIndexToFree = i
        break
      }
    }

    setAnswerWords(prev => prev.filter((_, i) => i !== answerIndex))
    if (bankIndexToFree >= 0) {
      setUsedIndices(prev => {
        const next = new Set(prev)
        next.delete(bankIndexToFree)
        return next
      })
    }
  }

  function handleCheck() {
    const correct =
      answerWords.length === correctOrder.length &&
      answerWords.every((w, i) => w.toLowerCase() === correctOrder[i].toLowerCase())

    setChecked(true)
    setIsCorrect(correct)

    // Show result briefly then submit
    setTimeout(() => onSubmit(answerWords), 1000)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Source sentence */}
      <div
        className="rounded-xl p-3"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
      >
        <p className="text-xs mb-1" style={{ color: 'var(--color-text-muted)' }}>Translate this line</p>
        <p className="text-base font-medium" style={{ color: 'var(--color-text-primary)' }}>{sourceText}</p>
      </div>

      {/* Answer area */}
      <div
        className="min-h-[56px] rounded-xl p-3 flex flex-wrap gap-2"
        style={{
          background: 'var(--color-surface)',
          border: `2px solid ${checked ? (isCorrect ? 'var(--color-accent)' : 'var(--color-danger)') : 'var(--color-surface-border)'}`,
        }}
      >
        {answerWords.length === 0 && (
          <p className="text-sm self-center" style={{ color: 'var(--color-text-muted)' }}>
            Tap words below to build the translation
          </p>
        )}
        {answerWords.map((word, i) => (
          <motion.button
            key={`${word}-${i}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => tapAnswerWord(i)}
            className="rounded-lg px-3 py-2 text-sm font-medium min-h-[36px]"
            style={{ background: 'var(--color-primary)', color: 'var(--color-text-primary)' }}
          >
            {word}
          </motion.button>
        ))}
      </div>

      {/* Correct answer reveal on wrong */}
      {checked && !isCorrect && (
        <p className="text-xs text-center" style={{ color: 'var(--color-accent)' }}>
          Correct: {correctOrder.join(' ')}
        </p>
      )}

      {/* Word bank */}
      <div className="flex flex-wrap gap-2">
        {wordBank.map((word, i) => (
          <motion.button
            key={`${word}-${i}`}
            whileTap={!usedIndices.has(i) && !checked ? { scale: 0.92 } : {}}
            onClick={() => tapBankWord(word, i)}
            disabled={usedIndices.has(i) || checked}
            className="rounded-lg px-3 py-2 text-sm font-medium min-h-[44px]"
            style={{
              background: usedIndices.has(i) ? 'transparent' : 'var(--color-surface-card)',
              color: usedIndices.has(i) ? 'transparent' : 'var(--color-text-primary)',
              border: '1px solid var(--color-surface-border)',
              opacity: usedIndices.has(i) ? 0.3 : 1,
            }}
          >
            {word}
          </motion.button>
        ))}
      </div>

      {/* Check button */}
      <motion.button
        whileTap={answerWords.length > 0 && !checked ? { scale: 0.97 } : {}}
        onClick={handleCheck}
        disabled={answerWords.length === 0 || checked}
        className="w-full rounded-2xl py-4 text-base font-bold"
        style={{
          background: answerWords.length > 0 && !checked
            ? 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
            : 'var(--color-surface-border)',
          color: '#fff',
          opacity: answerWords.length === 0 || checked ? 0.5 : 1,
          boxShadow: answerWords.length > 0 && !checked ? '0 4px 16px rgba(124,58,237,0.3)' : 'none',
        }}
      >
        Check
      </motion.button>
    </div>
  )
}
