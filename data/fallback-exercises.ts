import type { AnyExercise } from '@/types'

// ============================================================
// Fallback Exercises
// Pre-built exercises for lines 0–3 of each demo song.
// These fire when the Claude API is unavailable or too slow.
// Keyed by: `${songId}-${lineIndex}-${exerciseType}`
// ============================================================

// Populated in Step 5 once we verify which lines lrclib returns.
// Structure is defined here so the import doesn't break.

export const FALLBACK_EXERCISES: Record<string, AnyExercise> = {}

export function getFallbackExercise(
  songId: string,
  lineIndex: number,
  type: string
): AnyExercise | null {
  const key = `${songId}-${lineIndex}-${type}`
  return FALLBACK_EXERCISES[key] ?? null
}
