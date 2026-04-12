import Anthropic from '@anthropic-ai/sdk'
import type {
  AnyExercise, ExerciseType, LanguagePair, LyricLine,
  WordMatchExercise, TranslateSentenceExercise, FillBlankExercise,
  ListeningExercise, LightningRoundExercise,
} from '@/types'
import { buildExercisePrompt, SYSTEM_PROMPT } from './claude-prompts'
import { getFallbackExercise } from '@/data/fallback-exercises'

// ============================================================
// Claude API Exercise Generator
// Generates exercises from lyric lines using Claude.
// Falls back to hardcoded exercises on any failure.
// Caches generated exercises in memory — never regenerates the
// same exercise twice per session.
// ============================================================

// ── Exercise Type Sequence ────────────────────────────────────
// Line index → exercise type. Every 8th line is a lightning round.

export const EXERCISE_SEQUENCE: ExerciseType[] = [
  'word-match',
  'translate-sentence',
  'fill-blank',
  'listening',
]

export function getExerciseType(lineIndex: number): ExerciseType {
  // Every 8th line (0-indexed: 7, 15, 23...) triggers lightning round
  if ((lineIndex + 1) % 8 === 0) return 'lightning-round'
  return EXERCISE_SEQUENCE[lineIndex % EXERCISE_SEQUENCE.length]
}

// ── Validation ────────────────────────────────────────────────
// Throws if the parsed JSON doesn't match the expected shape.
// This is the guard against Claude returning malformed JSON.

export function validateExercise(data: AnyExercise, type: ExerciseType): void {
  switch (type) {
    case 'word-match': {
      const ex = data as WordMatchExercise
      if (!Array.isArray(ex.pairs) || ex.pairs.length === 0)
        throw new Error('word-match: pairs must be a non-empty array')
      break
    }
    case 'translate-sentence': {
      const ex = data as TranslateSentenceExercise
      if (!Array.isArray(ex.correctOrder) || ex.correctOrder.length === 0)
        throw new Error('translate-sentence: correctOrder must be a non-empty array')
      if (!Array.isArray(ex.wordBank) || ex.wordBank.length === 0)
        throw new Error('translate-sentence: wordBank must be a non-empty array')
      break
    }
    case 'fill-blank': {
      const ex = data as FillBlankExercise
      if (!ex.displayText) throw new Error('fill-blank: displayText is required')
      if (!ex.displayText.includes('___'))
        throw new Error('fill-blank: displayText must contain ___ (Claude returned a complete sentence with no blank)')
      if (!Array.isArray(ex.options) || ex.options.length < 4)
        throw new Error('fill-blank: options must have at least 4 items')
      if (!Array.isArray(ex.answers) || ex.answers.length === 0)
        throw new Error('fill-blank: answers must be a non-empty array')
      break
    }
    case 'listening': {
      const ex = data as ListeningExercise
      if (!Array.isArray(ex.options) || ex.options.length < 4)
        throw new Error('listening: options must have at least 4 items')
      if (!ex.correctOption) throw new Error('listening: correctOption is required')
      break
    }
    case 'lightning-round': {
      const ex = data as LightningRoundExercise
      if (!Array.isArray(ex.pairs) || ex.pairs.length === 0)
        throw new Error('lightning-round: pairs must be a non-empty array')
      break
    }
  }
}

// ── In-memory Cache ───────────────────────────────────────────
// Keyed by `${songId}-${lineIndex}-${type}`. Lives for the session.

const exerciseCache = new Map<string, AnyExercise>()

function cacheKey(songId: string, lineIndex: number, type: ExerciseType): string {
  return `${songId}-${lineIndex}-${type}`
}

// ── Base XP per type (mirrors xp.ts) ─────────────────────────
const BASE_XP: Record<ExerciseType, number> = {
  'word-match': 10, 'translate-sentence': 15, 'fill-blank': 12,
  'listening': 20, 'lightning-round': 5,
}

// ── generateExercise ──────────────────────────────────────────
// Main entry point. Returns a cached or freshly generated exercise.

export async function generateExercise(
  songId: string,
  line: LyricLine,
  lineIndex: number,
  pair: LanguagePair,
): Promise<AnyExercise> {
  const type = getExerciseType(lineIndex)
  const key  = cacheKey(songId, lineIndex, type)

  // 1. Return cached exercise if available
  if (exerciseCache.has(key)) {
    console.log(`[Claude] cache hit: ${key}`)
    return exerciseCache.get(key)!
  }

  // 2. Try Claude API
  try {
    const exercise = await callClaude(line, lineIndex, type, pair, songId)
    exerciseCache.set(key, exercise)
    console.log(`[Claude] generated: ${key}`)
    return exercise
  } catch (err) {
    console.warn(`[Claude] API failed for ${key}, using fallback:`, err)
  }

  // 3. Fallback to hardcoded exercise
  const fallback = getFallbackExercise(songId, lineIndex, type)
  if (fallback) {
    exerciseCache.set(key, fallback)
    console.log(`[Claude] fallback used: ${key}`)
    return fallback
  }

  // 4. Last resort: generate a minimal valid exercise from line data
  console.warn(`[Claude] no fallback for ${key}, using minimal exercise`)
  const minimal = buildMinimalExercise(line, lineIndex, type, pair, songId)
  exerciseCache.set(key, minimal)
  return minimal
}

// ── callClaude ────────────────────────────────────────────────
// Makes the actual API call and parses the response.

async function callClaude(
  line: LyricLine,
  lineIndex: number,
  type: ExerciseType,
  pair: LanguagePair,
  songId: string,
): Promise<AnyExercise> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  })

  const targetText = line.translation[pair.to] || line.translation['en'] || ''

  const userPrompt = buildExercisePrompt(
    line.text,
    targetText,
    pair,
    type,
    line.timestamp,
    line.endTimestamp,
  )

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })

  // Extract text content from response
  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude')

  // Parse JSON — Claude should return raw JSON per our system prompt
  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(content.text)
  } catch {
    // Strip markdown fences if Claude added them despite instructions
    const stripped = content.text.replace(/^```json?\n?/, '').replace(/\n?```$/, '').trim()
    parsed = JSON.parse(stripped)
  }

  // Merge the Claude payload with required BaseExercise fields
  const exercise = {
    id: `${songId}-${lineIndex}-${type}-${Date.now()}`,
    type,
    lineIndex,
    sourceText: line.text,
    targetText,
    xpReward: BASE_XP[type],
    // Add listening-specific fields
    ...(type === 'listening' && {
      youtubeStartTime: line.timestamp,
      youtubeEndTime: line.endTimestamp,
    }),
    // Add lightning-round duration
    ...(type === 'lightning-round' && { duration: 30 }),
    ...parsed,
  } as AnyExercise

  validateExercise(exercise, type)
  return exercise
}

// ── buildMinimalExercise ──────────────────────────────────────
// Last-resort exercise builder. Creates a valid but simple exercise
// directly from the lyric line data without any API call.

function buildMinimalExercise(
  line: LyricLine,
  lineIndex: number,
  type: ExerciseType,
  pair: LanguagePair,
  songId: string,
): AnyExercise {
  const id = `${songId}-${lineIndex}-${type}-minimal`
  const targetText = line.translation[pair.to] || ''
  const words = line.text.split(' ').slice(0, 4)

  const base = { id, lineIndex, sourceText: line.text, targetText, xpReward: BASE_XP[type] }

  // For all minimal fallbacks, use fill-blank style regardless of type
  // since we can always construct it from the translation text
  return {
    ...base,
    type: 'fill-blank',
    displayText: targetText || line.text,
    blankIndices: [0],
    options: [words[0] ?? 'word', words[1] ?? 'a', words[2] ?? 'the', words[3] ?? 'is'],
    answers: [words[0] ?? 'word'],
  } as FillBlankExercise
}

// ── preloadExercises ──────────────────────────────────────────
// Pre-generates exercises for the first N lines on song load.
// Remaining exercises are generated in the background as the user progresses.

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
