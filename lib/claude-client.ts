'use client'

import type { AnyExercise, ExerciseType, LanguagePair, LyricLine } from '@/types'
import { getExerciseType } from './claude'

// ============================================================
// Claude Client
// Browser-safe wrapper that calls the /api/exercise route
// instead of the Anthropic SDK directly (SDK is server-only).
// Mirrors the cache and preload API of lib/claude.ts.
// ============================================================

// Re-export getExerciseType so hooks can use it without importing server code
export { getExerciseType }

// In-memory cache — same key scheme as server-side cache
const cache = new Map<string, AnyExercise>()

function cacheKey(songId: string, lineIndex: number, type: ExerciseType): string {
  return `${songId}-${lineIndex}-${type}`
}

export async function generateExercise(
  songId: string,
  line: LyricLine,
  lineIndex: number,
  pair: LanguagePair,
): Promise<AnyExercise> {
  const type = getExerciseType(lineIndex)
  const key  = cacheKey(songId, lineIndex, type)

  if (cache.has(key)) return cache.get(key)!

  const res = await fetch('/api/exercise', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ songId, line, lineIndex, pair }),
  })

  if (!res.ok) throw new Error(`Exercise API error: ${res.status}`)

  const exercise = await res.json() as AnyExercise
  cache.set(key, exercise)
  return exercise
}

export async function preloadExercises(
  songId: string,
  lines: LyricLine[],
  pair: LanguagePair,
  count = 3,
): Promise<void> {
  const firstN = lines.slice(0, count)
  await Promise.allSettled(
    firstN.map((line, i) => generateExercise(songId, line, i, pair))
  )
}
