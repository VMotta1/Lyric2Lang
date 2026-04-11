'use client'

import { use, useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { DEMO_SONGS } from '@/data/songs'
import { useStore } from '@/lib/store'
import { loadLyricLines } from '@/lib/lrc'
import { useGameEngine } from '@/hooks/useGameEngine'
import LyricDisplay from '@/components/player/LyricDisplay'
import ExerciseOverlay from '@/components/player/ExerciseOverlay'
import type { LyricLine, LanguagePair } from '@/types'
import type { PlayerRef } from '@/hooks/useGameEngine'

// ============================================================
// Play Page  /learn/[songId]/play
// Full-screen game loop: YouTube → pauses → exercise → resumes
// ============================================================

// Load YouTube player client-only (uses window)
const YouTubePlayer = dynamic(
  () => import('@/components/player/YouTubePlayer'),
  { ssr: false }
)

interface Props {
  params: Promise<{ songId: string }>
}

export default function PlayPage({ params }: Props) {
  const { songId } = use(params)
  const router     = useRouter()
  const user       = useStore(s => s.user)
  const { resetSession, completeSession } = useStore()

  const song = DEMO_SONGS.find(s => s.id === songId)

  const [lines, setLines]     = useState<LyricLine[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  const [engineState, engineActions] = useGameEngine()
  const { phase, currentLineIndex, currentExercise, combo, xpEarned, lastAnswerCorrect, lastXPAwarded } = engineState
  const { initSession, onLineTrigger, submitAnswer, dismissFeedback, replayLine, setPlayerRef } = engineActions

  // Track whether the session was already completed so we don't double-fire
  const completedRef = useRef(false)

  // ── Load lyrics on mount ────────────────────────────────────
  useEffect(() => {
    if (!song) return

    resetSession()
    completedRef.current = false

    const pair: LanguagePair = user?.activePair ?? { from: 'en', to: 'es' }

    loadLyricLines(song, pair.to)
      .then(loaded => {
        setLines(loaded)
        initSession(loaded, pair, song.id)
        setLoading(false)
      })
      .catch(err => {
        console.error('[PlayPage] Failed to load lyrics:', err)
        setLoadError(true)
        setLoading(false)
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id])

  // ── Handle session complete / out-of-hearts ─────────────────
  useEffect(() => {
    if (completedRef.current) return

    if (phase === 'complete') {
      completedRef.current = true
      const accuracy = lines.length > 0
        ? engineState.answers.filter(a => a.correct).length / engineState.answers.length
        : 1
      completeSession(xpEarned, isNaN(accuracy) ? 1 : accuracy)
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Guard: song not found ───────────────────────────────────
  if (!song) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 p-8"
        style={{ background: 'var(--color-surface)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Song not found.</p>
        <button onClick={() => router.push('/library')}
          style={{ color: 'var(--color-primary-light)' }}>← Back to Library</button>
      </div>
    )
  }

  // ── Loading state ───────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4"
        style={{ background: 'var(--color-surface)' }}>
        <div className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Loading lyrics…
        </p>
      </div>
    )
  }

  // ── Error state ─────────────────────────────────────────────
  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 p-8"
        style={{ background: 'var(--color-surface)' }}>
        <p className="text-lg font-bold" style={{ color: 'var(--color-danger)' }}>Failed to load lyrics</p>
        <button
          onClick={() => router.push(`/learn/${song.id}`)}
          className="px-6 py-3 rounded-2xl font-semibold"
          style={{ background: 'var(--color-primary)', color: '#fff' }}
        >
          ← Back
        </button>
      </div>
    )
  }

  // ── Session Complete screen ─────────────────────────────────
  if (phase === 'complete') {
    const totalAnswers = engineState.answers.length
    const correctCount = engineState.answers.filter(a => a.correct).length
    const accuracy = totalAnswers > 0 ? Math.round((correctCount / totalAnswers) * 100) : 100

    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-6 py-10"
        style={{ background: 'var(--color-surface)' }}>
        <div className="text-6xl">🎉</div>
        <h1 className="text-2xl font-bold text-center" style={{ color: 'var(--color-text-primary)' }}>
          Lesson Complete!
        </h1>

        <div className="w-full rounded-2xl p-5 flex flex-col gap-4"
          style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>XP Earned</span>
            <span className="text-xl font-bold" style={{ color: 'var(--color-xp)' }}>⭐ {xpEarned}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Accuracy</span>
            <span className="text-xl font-bold" style={{ color: 'var(--color-accent)' }}>{accuracy}%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Lines Practiced</span>
            <span className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{lines.length}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => {
              completedRef.current = false
              router.replace(`/learn/${song.id}/play`)
            }}
            className="w-full rounded-2xl py-4 font-bold"
            style={{ background: 'var(--color-primary)', color: '#fff' }}
          >
            🔁 Play Again
          </button>
          <button
            onClick={() => router.push('/library')}
            className="w-full rounded-2xl py-4 font-bold"
            style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-surface-border)' }}
          >
            ← Back to Library
          </button>
        </div>
      </div>
    )
  }

  // ── Out of Hearts screen ────────────────────────────────────
  if (phase === 'out-of-hearts') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-6 py-10"
        style={{ background: 'var(--color-surface)' }}>
        <div className="text-6xl">💔</div>
        <h1 className="text-2xl font-bold text-center" style={{ color: 'var(--color-danger)' }}>
          Out of Hearts
        </h1>
        <p className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Practice more to refill your hearts and try again.
        </p>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => {
              completedRef.current = false
              router.replace(`/learn/${song.id}/play`)
            }}
            className="w-full rounded-2xl py-4 font-bold"
            style={{ background: 'var(--color-primary)', color: '#fff' }}
          >
            Try Again
          </button>
          <button
            onClick={() => router.push(`/learn/${song.id}`)}
            className="w-full rounded-2xl py-4 font-bold"
            style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-surface-border)' }}
          >
            ← Back to Overview
          </button>
        </div>
      </div>
    )
  }

  // ── Main game view ──────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen overflow-hidden"
      style={{ background: 'var(--color-surface)' }}>

      {/* Header bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <button
          onClick={() => router.push(`/learn/${song.id}`)}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'var(--color-surface-card)' }}
        >
          <span style={{ color: 'var(--color-text-primary)' }}>←</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="text-xs font-semibold truncate max-w-[180px]"
            style={{ color: 'var(--color-text-primary)' }}>
            {song.title}
          </span>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {song.artist}
          </span>
        </div>

        <div className="flex items-center gap-1 text-sm">
          <span style={{ color: 'var(--color-xp)' }}>⭐</span>
          <span className="font-bold" style={{ color: 'var(--color-xp)' }}>{xpEarned}</span>
        </div>
      </div>

      {/* YouTube player */}
      <div className="shrink-0 px-4 pb-2">
        <div className="rounded-xl overflow-hidden" style={{ height: 210 }}>
          <YouTubePlayer
            videoId={song.youtubeId}
            lyricLines={lines}
            currentLineIndex={currentLineIndex}
            isPlaying={phase === 'playing'}
            onReady={(ref: PlayerRef) => setPlayerRef(ref)}
            onLineTrigger={onLineTrigger}
          />
        </div>
      </div>

      {/* Lyric display — fills remaining space */}
      <div className="flex-1 overflow-hidden relative">
        <LyricDisplay
          lines={lines}
          currentLineIndex={currentLineIndex}
          onReplayLine={() => replayLine()}
          targetLang={user?.activePair?.to ?? 'es'}
        />
      </div>

      {/* Exercise overlay (slides up from bottom) */}
      <ExerciseOverlay
        phase={phase}
        exercise={currentExercise}
        combo={combo}
        hearts={user?.hearts ?? 5}
        onSubmitAnswer={submitAnswer}
        onDismissFeedback={dismissFeedback}
        onReplayLine={replayLine}
        onReplayAudio={replayLine}
        lastAnswerCorrect={lastAnswerCorrect}
        lastXPAwarded={lastXPAwarded}
      />
    </div>
  )
}
