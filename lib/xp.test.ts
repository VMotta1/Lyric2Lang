import { describe, it, expect } from 'vitest'
import { calculateXP, getLevelFromXP, getXPToNextLevel } from './xp'

// ── getLevelFromXP ────────────────────────────────────────────
// Thresholds from spec: 0, 100, 250, 500, 900, 1500, 2400, 3600, 5200, 7200

describe('getLevelFromXP', () => {
  it('returns level 1 at 0 XP', () => {
    expect(getLevelFromXP(0)).toBe(1)
  })

  it('returns level 1 just below threshold for level 2', () => {
    expect(getLevelFromXP(99)).toBe(1)
  })

  it('returns level 2 at exactly 100 XP', () => {
    expect(getLevelFromXP(100)).toBe(2)
  })

  it('returns level 7 at 2440 XP (thresholds: 2400=level7)', () => {
    // Spec's DEMO_USER has xp:2440,level:5 — that level is a pre-set display
    // value, not derived from XP. The math-correct level at 2440 is 7.
    expect(getLevelFromXP(2440)).toBe(7)
  })

  it('returns level 7 at exactly 2400 XP', () => {
    expect(getLevelFromXP(2400)).toBe(7)
  })

  it('returns level 10 at max threshold (7200 XP)', () => {
    expect(getLevelFromXP(7200)).toBe(10)
  })

  it('returns level 10 above max threshold', () => {
    expect(getLevelFromXP(99999)).toBe(10)
  })
})

// ── calculateXP ───────────────────────────────────────────────
// Base XP: word-match=10, translate-sentence=15, fill-blank=12,
//          listening=20, lightning-round=5 per correct
// Combos: 3=1.5x, 5=2x, 10+=3x
// Wrong = 0 XP

describe('calculateXP', () => {
  it('awards 0 XP for a wrong answer', () => {
    expect(calculateXP('word-match', false, 0)).toBe(0)
  })

  it('awards base 10 XP for correct word-match with no combo', () => {
    expect(calculateXP('word-match', true, 0)).toBe(10)
  })

  it('awards base 15 XP for correct translate-sentence', () => {
    expect(calculateXP('translate-sentence', true, 0)).toBe(15)
  })

  it('awards base 12 XP for correct fill-blank', () => {
    expect(calculateXP('fill-blank', true, 0)).toBe(12)
  })

  it('awards base 20 XP for correct listening', () => {
    expect(calculateXP('listening', true, 0)).toBe(20)
  })

  it('awards base 5 XP for correct lightning-round', () => {
    expect(calculateXP('lightning-round', true, 0)).toBe(5)
  })

  it('applies 1.5x multiplier at combo 3', () => {
    expect(calculateXP('word-match', true, 3)).toBe(15) // 10 * 1.5
  })

  it('applies 2x multiplier at combo 5', () => {
    expect(calculateXP('word-match', true, 5)).toBe(20) // 10 * 2
  })

  it('applies 3x multiplier at combo 10', () => {
    expect(calculateXP('word-match', true, 10)).toBe(30) // 10 * 3
  })

  it('applies 3x multiplier above combo 10', () => {
    expect(calculateXP('listening', true, 15)).toBe(60) // 20 * 3
  })
})

// ── getXPToNextLevel ──────────────────────────────────────────

describe('getXPToNextLevel', () => {
  it('returns correct progress at 0 XP', () => {
    const result = getXPToNextLevel(0)
    expect(result.current).toBe(0)
    expect(result.needed).toBe(100)
    expect(result.progress).toBe(0)
  })

  it('returns correct progress midway through level 1', () => {
    const result = getXPToNextLevel(50)
    expect(result.current).toBe(50)
    expect(result.needed).toBe(100)
    expect(result.progress).toBeCloseTo(0.5)
  })

  it('returns progress 1.0 at max level', () => {
    const result = getXPToNextLevel(7200)
    expect(result.progress).toBe(1)
  })

  it('returns correct progress at 2440 XP (level 7, threshold 2400→3600)', () => {
    const result = getXPToNextLevel(2440)
    expect(result.current).toBe(40)           // 2440 - 2400
    expect(result.needed).toBe(1200)          // 3600 - 2400
    expect(result.progress).toBeCloseTo(40 / 1200)
  })
})
