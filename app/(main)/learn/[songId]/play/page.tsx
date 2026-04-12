'use client'

import { use, useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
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
        <motion.div
          className="text-4xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
        >
          🎵
        </motion.div>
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

    const stats = [
      { label: 'XP Earned',      value: `⭐ ${xpEarned}`,    color: 'var(--color-xp)' },
      { label: 'Accuracy',       value: `${accuracy}%`,      color: 'var(--color-accent)' },
      { label: 'Lines Practiced',value: String(lines.length), color: 'var(--color-primary-light)' },
    ]

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="flex flex-col items-center justify-center min-h-screen gap-6 px-6 py-10"
        style={{ background: 'var(--color-surface)' }}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 280, damping: 18 }}
          className="text-7xl"
        >
          🎉
        </motion.div>

        <h1 className="text-3xl font-black tracking-tight text-gradient-primary text-center">
          Lesson Complete!
        </h1>

        <div className="w-full rounded-2xl overflow-hidden shadow-card-raised"
          style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + i * 0.1, duration: 0.3 }}
              className="flex justify-between items-center px-5 py-4"
              style={{ borderBottom: i < stats.length - 1 ? '1px solid var(--color-surface-border)' : 'none' }}
            >
              <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</span>
              <span className="text-xl font-black stat-num" style={{ color: stat.color }}>{stat.value}</span>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col gap-3 w-full">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              completedRef.current = false
              router.replace(`/learn/${song.id}/play`)
            }}
            className="w-full rounded-2xl py-4 font-bold"
            style={{
              background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
              color: '#fff',
              boxShadow: '0 4px 24px rgba(124,58,237,0.4)',
            }}
          >
            🔁 Play Again
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push('/library')}
            className="w-full rounded-2xl py-4 font-bold"
            style={{
              background: 'var(--color-surface-card)', color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-surface-border)',
            }}
          >
            ← Back to Library
          </motion.button>
        </div>
      </motion.div>
    )
  }

  // ── Out of Hearts screen ────────────────────────────────────
  if (phase === 'out-of-hearts') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="flex flex-col items-center justify-center min-h-screen gap-6 px-6 py-10"
        style={{ background: 'var(--color-surface)' }}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 16 }}
          className="text-7xl"
        >
          💔
        </motion.div>

        <h1 className="text-3xl font-black tracking-tight text-center" style={{ color: 'var(--color-danger)' }}>
          Out of Hearts
        </h1>
        <p className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Practice more to refill your hearts and try again.
        </p>

        {/* Empty hearts display */}
        <div className="flex gap-2 text-3xl">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 0.2, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.07 }}
            >
              ❤️
            </motion.span>
          ))}
        </div>

        <div className="flex flex-col gap-3 w-full">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              completedRef.current = false
              router.replace(`/learn/${song.id}/play`)
            }}
            className="w-full rounded-2xl py-4 font-bold"
            style={{
              background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
              color: '#fff',
              boxShadow: '0 4px 20px rgba(239,68,68,0.35)',
            }}
          >
            Try Again
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push(`/learn/${song.id}`)}
            className="w-full rounded-2xl py-4 font-bold"
            style={{
              background: 'var(--color-surface-card)', color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-surface-border)',
            }}
          >
            ← Back to Overview
          </motion.button>
        </div>
      </motion.div>
    )
  }

  // ── Main game view ──────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen overflow-hidden"
      style={{ background: 'var(--color-surface)' }}>

      {/* Header bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => router.push(`/learn/${song.id}`)}
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
        >
          <span style={{ color: 'var(--color-text-primary)' }}>←</span>
        </motion.button>

        <div className="flex flex-col items-center flex-1 mx-3 min-w-0">
          <span className="text-sm font-bold truncate max-w-full"
            style={{ color: 'var(--color-text-primary)' }}>
            {song.title}
          </span>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {song.artist}
          </span>
        </div>

        {/* XP pill */}
        <div
          className="flex items-center gap-1 rounded-full px-3 py-1.5 shrink-0"
          style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
        >
          <span className="text-sm">⭐</span>
          <span className="text-sm font-black stat-num" style={{ color: 'var(--color-xp)' }}>{xpEarned}</span>
        </div>
      </div>

      {/* YouTube player */}
      <div className="shrink-0 px-4 pb-2">
        <div className="rounded-xl overflow-hidden shadow-card" style={{ height: 210, border: '1px solid var(--color-surface-border)' }}>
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
