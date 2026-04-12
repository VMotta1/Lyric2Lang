import type { ExerciseType, LanguagePair } from '@/types'

// ============================================================
// Claude Exercise Prompt Templates
// One prompt per exercise type. Each returns a strict JSON schema
// description so Claude outputs clean, parseable JSON every time.
// ============================================================

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
}

export function buildExercisePrompt(
  sourceText: string,
  targetText: string,
  pair: LanguagePair,
  type: ExerciseType,
  youtubeStartTime?: number,
  youtubeEndTime?: number,
): string {
  const from = LANGUAGE_NAMES[pair.from]
  const to   = LANGUAGE_NAMES[pair.to]

  const base = `Source language: ${from}
Target language: ${to}
Source lyric: "${sourceText}"
Target translation: "${targetText}"
Exercise type: ${type}`

  switch (type) {
    case 'word-match':
      return `${base}

Create a word-match exercise with exactly 4 word/phrase pairs drawn from the lyric.
Return ONLY this JSON, no markdown, no explanation:
{
  "pairs": [
    { "source": "<word in ${from}>", "target": "<translation in ${to}>" },
    { "source": "...", "target": "..." },
    { "source": "...", "target": "..." },
    { "source": "...", "target": "..." }
  ]
}`

    case 'translate-sentence':
      return `${base}

Create a sentence translation exercise where the user reassembles the ${to} translation word by word.
Include the correct words plus 2-3 plausible distractor words that don't belong.
Return ONLY this JSON, no markdown, no explanation:
{
  "wordBank": ["<shuffled list of correct words + distractors>"],
  "correctOrder": ["<correct words in order>"],
  "direction": "source-to-target"
}`

    case 'fill-blank':
      return `${base}

Create a fill-in-the-blank exercise. The learner sees the SONG LYRIC with one word missing and must pick the correct word from 4 options — exactly like Duolingo.

Rules:
- displayText: copy the SOURCE LYRIC exactly, replacing ONE meaningful content word with ___
- Do NOT blank short function words (et, le, la, de, en, a, y, o, un, que, the, a, is)
- options: exactly 4 words in the SAME LANGUAGE as the source lyric (1 correct + 3 plausible distractors that fit grammatically but are wrong)
- answers: exactly the one word you replaced with ___
- CRITICAL: displayText MUST contain ___ — a complete sentence with no ___ is a broken exercise

Example — source lyric: "Dit toujours et dit divorce"
Correct output:
{
  "displayText": "Dit ___ et dit divorce",
  "blankIndices": [1],
  "options": ["toujours", "jamais", "encore", "souvent"],
  "answers": ["toujours"]
}

Return ONLY this JSON, no markdown, no explanation:
{
  "displayText": "<source lyric with exactly one ___ replacing a content word>",
  "blankIndices": [<0-based index of the blanked word>],
  "options": ["<correct word>", "<distractor>", "<distractor>", "<distractor>"],
  "answers": ["<correct word>"]
}`

    case 'listening':
      return `${base}
YouTube start time: ${youtubeStartTime ?? 0}s
YouTube end time: ${youtubeEndTime ?? 5}s

Create a listening comprehension exercise. Provide exactly 4 possible ${to} translations of the lyric.
Only one should be correct. Make distractors plausible but clearly wrong on close inspection.
Return ONLY this JSON, no markdown, no explanation:
{
  "options": ["<correct translation>", "<distractor>", "<distractor>", "<distractor>"],
  "correctOption": "<correct translation>"
}`

    case 'lightning-round':
      return `${base}

Create a lightning round with 8 word pairs drawn from this and recent lyrics.
Return ONLY this JSON, no markdown, no explanation:
{
  "pairs": [
    { "source": "<word in ${from}>", "target": "<translation in ${to}>" }
  ]
}`

    default:
      return base
  }
}

export const SYSTEM_PROMPT = `You are a language learning exercise generator for LyricLang.
You receive a lyric line and its translation, and return a JSON exercise object.
Return ONLY valid JSON. No markdown. No explanation. No backticks. No prose.
The response must be parseable by JSON.parse() with no preprocessing.`
