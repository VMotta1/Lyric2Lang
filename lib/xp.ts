import type { ExerciseType } from '@/types'

// ============================================================
// XP System
// All XP calculation, leveling, and progress logic lives here.
// ============================================================

// ── Level Thresholds ──────────────────────────────────────────
// Index = level - 1. Level 1 starts at 0 XP, level 10 at 7200.
const LEVEL_THRESHOLDS = [0, 100, 250, 500, 900, 1500, 2400, 3600, 5200, 7200]

// ── Base XP Per Exercise Type ─────────────────────────────────
const BASE_XP: Record<ExerciseType, number> = {
  'word-match':         10,
  'translate-sentence': 15,
  'fill-blank':         12,
  'listening':          20,
  'lightning-round':    5,
}

// ── Combo Multipliers ─────────────────────────────────────────
// Applied to the base XP when streak >= threshold.
function getComboMultiplier(combo: number): number {
  if (combo >= 10) return 3
  if (combo >= 5)  return 2
  if (combo >= 3)  return 1.5
  return 1
}

// ── calculateXP ───────────────────────────────────────────────
// Returns XP awarded for a single answer.
// Wrong answers always return 0.
export function calculateXP(
  type: ExerciseType,
  correct: boolean,
  combo: number
): number {
  if (!correct) return 0
  return Math.round(BASE_XP[type] * getComboMultiplier(combo))
}

// ── getLevelFromXP ────────────────────────────────────────────
// Returns the level (1-indexed) for a given total XP value.
export function getLevelFromXP(xp: number): number {
  // Walk thresholds from highest to lowest; return the first level whose
  // threshold is <= the given XP. Levels are 1-indexed.
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1
  }
  return 1
}

// ── getXPToNextLevel ──────────────────────────────────────────
// Returns XP progress within the current level.
// At max level (10), returns progress = 1.
export function getXPToNextLevel(xp: number): {
  current: number  // XP earned within the current level
  needed: number   // Total XP required for this level span
  progress: number // 0–1 fraction
} {
  const level = getLevelFromXP(xp)

  // At max level: full bar
  if (level >= LEVEL_THRESHOLDS.length) {
    return { current: xp, needed: xp, progress: 1 }
  }

  const levelStart = LEVEL_THRESHOLDS[level - 1]
  const levelEnd   = LEVEL_THRESHOLDS[level]
  const current    = xp - levelStart
  const needed     = levelEnd - levelStart

  return {
    current,
    needed,
    progress: needed > 0 ? current / needed : 1,
  }
}
