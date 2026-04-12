'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WordMatchExercise } from '@/types'

// ============================================================
// WordMatch
// Two columns: source words left, target words right.
// Tap one from each side to attempt a match.
// Correct pair: both words animate together then disappear.
// Wrong pair: both words shake red, selection resets.
// All pairs matched → auto-submits correct.
// ============================================================

interface Props {
  exercise: WordMatchExercise
  onSubmit: (answer: string) => void
}

type MatchState = 'idle' | 'matched' | 'wrong'

interface WordState {
  matched: boolean
  state: MatchState
}

export default function WordMatch({ exercise, onSubmit }: Props) {
  const { pairs } = exercise

  // Start unshuffled (matches SSR), then shuffle after mount to avoid hydration mismatch
  const [shuffledTargets, setShuffledTargets] = useState<string[]>(
    pairs.map(p => p.target)
  )

  useEffect(() => {
    setShuffledTargets(prev => [...prev].sort(() => Math.random() - 0.5))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [selectedSource, setSelectedSource] = useState<number | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null)
  const [sourceStates, setSourceStates]     = useState<WordState[]>(
    pairs.map(() => ({ matched: false, state: 'idle' as MatchState }))
  )
  const [targetStates, setTargetStates] = useState<Record<string, WordState>>(
    Object.fromEntries(shuffledTargets.map(t => [t, { matched: false, state: 'idle' as MatchState }]))
  )
  const [matchedCount, setMatchedCount] = useState(0)

  function handleSourceTap(index: number) {
    if (sourceStates[index].matched) return
    setSelectedSource(index)

    // If target already selected, attempt match
    if (selectedTarget !== null) {
      attemptMatch(index, selectedTarget)
    }
  }

  function handleTargetTap(word: string) {
    if (targetStates[word].matched) return
    setSelectedTarget(word)

    // If source already selected, attempt match
    if (selectedSource !== null) {
      attemptMatch(selectedSource, word)
    }
  }

  function attemptMatch(sourceIndex: number, targetWord: string) {
    const correct = pairs[sourceIndex].target === targetWord

    if (correct) {
      // Mark both as matched
      setSourceStates(prev => {
        const next = [...prev]
        next[sourceIndex] = { matched: true, state: 'matched' }
        return next
      })
      setTargetStates(prev => ({
        ...prev,
        [targetWord]: { matched: true, state: 'matched' },
      }))

      const newCount = matchedCount + 1
      setMatchedCount(newCount)
      setSelectedSource(null)
      setSelectedTarget(null)

      // All pairs matched — auto-submit
      if (newCount === pairs.length) {
        setTimeout(() => onSubmit('all-matched'), 400)
      }
    } else {
      // Flash wrong state then reset
      setSourceStates(prev => {
        const next = [...prev]
        next[sourceIndex] = { ...next[sourceIndex], state: 'wrong' }
        return next
      })
      setTargetStates(prev => ({
        ...prev,
        [targetWord]: { ...prev[targetWord], state: 'wrong' },
      }))

      setTimeout(() => {
        setSourceStates(prev => {
          const next = [...prev]
          next[sourceIndex] = { ...next[sourceIndex], state: 'idle' }
          return next
        })
        setTargetStates(prev => ({
          ...prev,
          [targetWord]: { ...prev[targetWord], state: 'idle' },
        }))
        setSelectedSource(null)
        setSelectedTarget(null)
      }, 500)
    }
  }

  function getWordStyle(state: MatchState, isSelected: boolean): React.CSSProperties {
    if (state === 'matched') return {
      background: 'var(--color-accent-dark)', color: 'var(--color-text-primary)', opacity: 0.5,
      border: '1px solid transparent',
    }
    if (state === 'wrong') return {
      background: 'var(--color-danger)', color: '#fff',
      border: '1px solid var(--color-danger-light)',
      boxShadow: '0 0 0 3px rgba(239,68,68,0.3)',
    }
    if (isSelected) return {
      background: 'var(--color-primary)', color: '#fff',
      border: '2px solid var(--color-primary-light)',
      boxShadow: '0 0 0 3px rgba(124,58,237,0.3)',
    }
    return {
      background: 'var(--color-surface-card)', color: 'var(--color-text-primary)',
      border: '1px solid var(--color-surface-border)',
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-center" style={{ color: 'var(--color-text-secondary)' }}>
        Tap a word on each side to match them
      </p>

      <div className="grid grid-cols-2 gap-3">
        {/* Source column */}
        <div className="flex flex-col gap-2">
          {pairs.map((pair, i) => (
            <AnimatePresence key={pair.source}>
              {!sourceStates[i].matched && (
                <motion.button
                  animate={sourceStates[i].state === 'wrong' ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  onClick={() => handleSourceTap(i)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-center min-h-[44px]"
                  style={getWordStyle(sourceStates[i].state, selectedSource === i)}
                >
                  {pair.source}
                </motion.button>
              )}
            </AnimatePresence>
          ))}
        </div>

        {/* Target column */}
        <div className="flex flex-col gap-2">
          {shuffledTargets.map((word) => (
            <AnimatePresence key={word}>
              {!targetStates[word].matched && (
                <motion.button
                  animate={targetStates[word].state === 'wrong' ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  onClick={() => handleTargetTap(word)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-center min-h-[44px]"
                  style={getWordStyle(targetStates[word].state, selectedTarget === word)}
                >
                  {word}
                </motion.button>
              )}
            </AnimatePresence>
          ))}
        </div>
      </div>
    </div>
  )
}
