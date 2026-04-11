import type { Language, LyricLine, Song } from '@/types'

// ============================================================
// LRC Integration
// Fetches timed lyrics from lrclib.net and parses them into
// LyricLine[] structures that the game engine consumes.
//
// LRC format:  [mm:ss.xx]text
// Some lrclib responses embed translations after a `^` separator:
//   [00:20.75] Si te quieres divertir^If you want to have fun
// We parse this when present; otherwise translation is left empty
// for Claude to fill at exercise-generation time.
// ============================================================

const LRC_API = 'https://lrclib.net/api/get'

// ── Types ─────────────────────────────────────────────────────

export interface ParsedLine {
  timestamp: number  // seconds
  text: string       // source language text
  embeddedTranslation: string | null  // parsed from ^ if present
}

// ── fetchLRC ─────────────────────────────────────────────────
// Hits lrclib.net and returns the raw syncedLyrics string.
// Returns null if the request fails or no synced data exists.

export async function fetchLRC(
  artist: string,
  title: string
): Promise<string | null> {
  try {
    const url = `${LRC_API}?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    return data.syncedLyrics ?? null
  } catch {
    return null
  }
}

// ── parseLRC ──────────────────────────────────────────────────
// Parses a raw LRC string into structured ParsedLine objects.
//
// Handles:
//   [mm:ss.xx]text          — standard format
//   [mm:ss.xx]text^trans    — lrclib embedded translation
//   [mm:ss.xx]              — empty lines (skipped)
//   [offset:...]            — metadata tags (skipped)

export function parseLRC(raw: string): ParsedLine[] {
  const lines: ParsedLine[] = []

  // Match lines of the form [mm:ss.xx] or [mm:ss.xxx]
  const LINE_RE = /^\[(\d{2}):(\d{2}\.\d+)\](.*)/

  for (const rawLine of raw.split('\n')) {
    const match = rawLine.trim().match(LINE_RE)
    if (!match) continue

    const minutes = parseInt(match[1], 10)
    const seconds = parseFloat(match[2])
    const timestamp = minutes * 60 + seconds

    const content = match[3].trim()
    if (!content) continue  // skip empty lyric lines

    // Split embedded translation if present
    const caretIdx = content.indexOf('^')
    const text = caretIdx >= 0 ? content.slice(0, caretIdx).trim() : content
    const embeddedTranslation = caretIdx >= 0 ? content.slice(caretIdx + 1).trim() : null

    if (!text) continue  // skip lines that are only a translation

    lines.push({ timestamp, text, embeddedTranslation })
  }

  // Sort by timestamp (lrclib is usually sorted, but be safe)
  lines.sort((a, b) => a.timestamp - b.timestamp)

  return lines
}

// ── buildLyricLines ───────────────────────────────────────────
// Merges parsed LRC timing data with the song's translation data
// to produce the full LyricLine[] array the game engine uses.
//
// endTimestamp for each line = next line's timestamp.
// Last line's endTimestamp = timestamp + 5s (reasonable default).

export function buildLyricLines(
  parsed: ParsedLine[],
  song: Song,
  targetLang: Language
): LyricLine[] {
  return parsed.map((line, i) => {
    const next = parsed[i + 1]
    const endTimestamp = next ? next.timestamp : line.timestamp + 5

    // Use embedded translation if available; otherwise use pre-stored
    // song translation at this line index; otherwise empty string
    // (Claude will supply the translation during exercise generation)
    const storedTranslation = song.translations[targetLang]?.[i] ?? ''
    const translation = line.embeddedTranslation ?? storedTranslation

    return {
      timestamp: line.timestamp,
      endTimestamp,
      text: line.text,
      translation: {
        en: targetLang === 'en' ? translation : (line.embeddedTranslation ?? song.translations['en']?.[i] ?? ''),
        es: targetLang === 'es' ? translation : (song.translations['es']?.[i] ?? ''),
        fr: targetLang === 'fr' ? translation : (song.translations['fr']?.[i] ?? ''),
      },
      words: [],  // populated by Claude during exercise generation
    }
  })
}

// ── loadLyricLines ────────────────────────────────────────────
// Top-level entry point used by the play page.
// Tries lrclib first; falls back to song.fallbackTimestamps.
// Logs the data source for debugging.

export async function loadLyricLines(
  song: Song,
  targetLang: Language
): Promise<LyricLine[]> {
  const raw = await fetchLRC(song.lrcArtist, song.lrcTitle)

  if (raw) {
    const parsed = parseLRC(raw)
    if (parsed.length > 0) {
      console.log(`[LRC] source: api — ${parsed.length} lines for "${song.title}"`)
      return buildLyricLines(parsed, song, targetLang)
    }
  }

  // ── Fallback: use hardcoded timestamps from songs.ts ──────
  console.warn(`[LRC] source: fallback — using hardcoded timestamps for "${song.title}"`)

  const timestamps = song.fallbackTimestamps ?? []
  const fallbackParsed: ParsedLine[] = timestamps.map((ts, i) => ({
    timestamp: ts,
    text: song.translations[song.language]?.[i] ?? `Line ${i + 1}`,
    embeddedTranslation: null,
  }))

  return buildLyricLines(fallbackParsed, song, targetLang)
}
