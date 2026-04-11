import { describe, it, expect } from 'vitest'
import { validateExercise, getExerciseType, EXERCISE_SEQUENCE } from './claude'
import type { WordMatchExercise, FillBlankExercise, TranslateSentenceExercise, ListeningExercise } from '@/types'

// ── getExerciseType ───────────────────────────────────────────
// Sequence: word-match(0), translate-sentence(1), fill-blank(2), listening(3)
// Every 8th line (index 7, 15, 23...) = lightning-round

describe('getExerciseType', () => {
  it('returns word-match for line 0', () => {
    expect(getExerciseType(0)).toBe('word-match')
  })

  it('returns translate-sentence for line 1', () => {
    expect(getExerciseType(1)).toBe('translate-sentence')
  })

  it('returns fill-blank for line 2', () => {
    expect(getExerciseType(2)).toBe('fill-blank')
  })

  it('returns listening for line 3', () => {
    expect(getExerciseType(3)).toBe('listening')
  })

  it('cycles back to word-match for line 4', () => {
    expect(getExerciseType(4)).toBe('word-match')
  })

  it('returns lightning-round for line 7 (every 8th)', () => {
    expect(getExerciseType(7)).toBe('lightning-round')
  })

  it('returns lightning-round for line 15', () => {
    expect(getExerciseType(15)).toBe('lightning-round')
  })

  it('does NOT return lightning-round for line 8', () => {
    expect(getExerciseType(8)).not.toBe('lightning-round')
  })
})

// ── validateExercise ──────────────────────────────────────────
// Checks that parsed Claude JSON matches the expected exercise shape

describe('validateExercise', () => {
  it('validates a correct WordMatchExercise', () => {
    const exercise: WordMatchExercise = {
      id: 'test-1', type: 'word-match', lineIndex: 0,
      sourceText: 'source', targetText: 'target', xpReward: 10,
      pairs: [{ source: 'hello', target: 'hola' }],
    }
    expect(() => validateExercise(exercise, 'word-match')).not.toThrow()
  })

  it('throws if word-match has no pairs', () => {
    const bad = { id: 'x', type: 'word-match', lineIndex: 0, sourceText: '', targetText: '', xpReward: 10, pairs: [] }
    expect(() => validateExercise(bad as WordMatchExercise, 'word-match')).toThrow()
  })

  it('validates a correct FillBlankExercise', () => {
    const exercise: FillBlankExercise = {
      id: 'test-2', type: 'fill-blank', lineIndex: 2,
      sourceText: 'source', targetText: 'target', xpReward: 12,
      displayText: 'I ___ you', blankIndices: [1], options: ['love', 'hate', 'see', 'know'], answers: ['love'],
    }
    expect(() => validateExercise(exercise, 'fill-blank')).not.toThrow()
  })

  it('throws if fill-blank has fewer than 4 options', () => {
    const bad: FillBlankExercise = {
      id: 'x', type: 'fill-blank', lineIndex: 2, sourceText: '', targetText: '', xpReward: 12,
      displayText: '___ test', blankIndices: [0], options: ['a', 'b'], answers: ['a'],
    }
    expect(() => validateExercise(bad, 'fill-blank')).toThrow()
  })

  it('validates a correct TranslateSentenceExercise', () => {
    const exercise: TranslateSentenceExercise = {
      id: 'test-3', type: 'translate-sentence', lineIndex: 1,
      sourceText: 'source', targetText: 'target', xpReward: 15,
      direction: 'source-to-target', wordBank: ['I', 'love', 'music', 'hate'], correctOrder: ['I', 'love', 'music'],
    }
    expect(() => validateExercise(exercise, 'translate-sentence')).not.toThrow()
  })

  it('throws if translate-sentence correctOrder is empty', () => {
    const bad: TranslateSentenceExercise = {
      id: 'x', type: 'translate-sentence', lineIndex: 1, sourceText: '', targetText: '', xpReward: 15,
      direction: 'source-to-target', wordBank: ['a'], correctOrder: [],
    }
    expect(() => validateExercise(bad, 'translate-sentence')).toThrow()
  })
})
