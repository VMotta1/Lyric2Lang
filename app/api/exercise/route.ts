import { generateExercise } from '@/lib/claude'
import type { LanguagePair, LyricLine } from '@/types'

// ============================================================
// POST /api/exercise
// Server-side exercise generation endpoint.
// Called by claude-client.ts from the browser.
// ============================================================

export async function POST(request: Request) {
  try {
    const { songId, line, lineIndex, pair } = await request.json() as {
      songId: string
      line: LyricLine
      lineIndex: number
      pair: LanguagePair
    }

    if (!songId || !line || lineIndex == null || !pair) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const exercise = await generateExercise(songId, line, lineIndex, pair)
    return Response.json(exercise)
  } catch (err) {
    console.error('[/api/exercise]', err)
    return Response.json({ error: String(err) }, { status: 500 })
  }
}
