'use client'

import { use, useEffect, useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { DEMO_SONGS } from '@/data/songs'
import { useStore } from '@/lib/store'
import { loadLyricLines } from '@/lib/lrc'
import { useGameEngine } from '@/hooks/useGameEngine'
import LyricDisplay from '@/components/player/LyricDisplay'
import ExerciseOverlay from '@/components/player/ExerciseOverlay'
import type { LyricLine, LanguagePair } from '@/types'
import type { PlayerRef } from '@/hooks/useGameEngine'

// ── Viewport hook — avoids rendering YouTubePlayer twice ────
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isDesktop
}

// ============================================================
// Play Page — Reform transformation
// Album color extraction → radial gradient bg
// Cinematic lyric display, blurs during exercise
// Replay pill (fixed, hides during exercise)
// ============================================================

const YouTubePlayer = dynamic(
  () => import('@/components/player/YouTubePlayer'),
  { ssr: false }
)

interface Props {
  params: Promise<{ songId: string }>
}

function extractAlbumColor(youtubeId: string): Promise<string> {
  return new Promise(resolve => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 10; canvas.height = 10
        const ctx = canvas.getContext('2d')
        if (!ctx) { resolve('#7C3AED'); return }
        ctx.drawImage(img, 0, 0, 10, 10)
        const pixels = ctx.getImageData(0, 0, 10, 10).data
        let best = { s: 0, r: 0, g: 0, b: 0 }
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i] / 255, g = pixels[i + 1] / 255, b = pixels[i + 2] / 255
          const max = Math.max(r, g, b), min = Math.min(r, g, b)
          const l = (max + min) / 2
          const s = max === min ? 0 : l > 0.5
            ? (max - min) / (2 - max - min)
            : (max - min) / (max + min)
          if (s > best.s && l > 0.15 && l < 0.75) {
            best = { s, r, g, b }
          }
        }
        if (best.s > 0) {
          const hex = '#' + [best.r, best.g, best.b]
            .map(v => Math.round(v * 255).toString(16).padStart(2, '0'))
            .join('')
          resolve(hex)
        } else {
          resolve('#7C3AED')
        }
      } catch {
        resolve('#7C3AED')
      }
    }
    img.onerror = () => resolve('#7C3AED')
  })
}

export default function PlayPage({ params }: Props) {
  const { songId } = use(params)
  const router     = useRouter()
  const user       = useStore(s => s.user)
  const { resetSession, completeSession } = useStore()
  const isDesktop  = useIsDesktop()

  const song = DEMO_SONGS.find(s => s.id === songId)

  const [lines, setLines]         = useState<LyricLine[]>([])
  const [loading, setLoading]     = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [albumColor, setAlbumColor] = useState('#7C3AED')
  const [headerVisible, setHeaderVisible] = useState(true)
  const [replayPulse, setReplayPulse]     = useState(false)

  const [engineState, engineActions] = useGameEngine()
  const { phase, currentLineIndex, currentExercise, combo, xpEarned, lastAnswerCorrect, lastXPAwarded } = engineState
  const { initSession, onLineTrigger, submitAnswer, dismissFeedback, replayLine, setPlayerRef } = engineActions

  const completedRef = useRef(false)

  const isExerciseOpen = phase === 'exercise' || phase === 'feedback'

  // Extract album color on mount
  useEffect(() => {
    if (!song) return
    extractAlbumColor(song.youtubeId).then(color => {
      setAlbumColor(color)
      document.documentElement.style.setProperty('--album-color', color)
    })
    return () => {
      document.documentElement.style.removeProperty('--album-color')
    }
  }, [song?.youtubeId]) // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleReplayLine = useCallback(() => {
    replayLine()
    setReplayPulse(true)
    setTimeout(() => setReplayPulse(false), 800)
  }, [replayLine])

  if (!song) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4 p-8"
        style={{ background: 'var(--color-surface)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Song not found.</p>
        <button onClick={() => router.push('/library')} style={{ color: 'var(--color-primary-light)' }}>
          ← Back to Library
        </button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4"
        style={{ background: 'var(--color-surface)' }}>
        {/* Skeleton matching exercise card shape */}
        <div className="w-full max-w-sm px-6 space-y-3 animate-pulse">
          <div className="h-4 rounded-full" style={{ background: 'var(--color-surface-card)' }} />
          <div className="h-52 rounded-2xl" style={{ background: 'var(--color-surface-card)' }} />
          <div className="h-14 rounded-xl" style={{ background: 'var(--color-surface-card)' }} />
          <div className="h-14 rounded-xl" style={{ background: 'var(--color-surface-card)' }} />
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Loading lyrics…</p>
      </div>
    )
  }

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

  // ── Session Complete ────────────────────────────────────────
  if (phase === 'complete') {
    const totalAnswers = engineState.answers.length
    const correctCount = engineState.answers.filter(a => a.correct).length
    const accuracy     = totalAnswers > 0 ? Math.round((correctCount / totalAnswers) * 100) : 100

    const stats = [
      { label: 'XP Earned',       value: `⭐ ${xpEarned}`,    color: '#F59E0B' },
      { label: 'Accuracy',        value: `${accuracy}%`,      color: '#10B981' },
      { label: 'Lines Practiced', value: String(lines.length), color: 'var(--color-primary-light)' },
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

        <div className="w-full rounded-2xl overflow-hidden"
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
              background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
              color: '#fff',
              boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
            }}
          >
            🔁 Play Again
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push('/library')}
            className="w-full rounded-2xl py-4 font-bold"
            style={{
              background: 'var(--color-surface-card)',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-surface-border)',
            }}
          >
            ← Back to Library
          </motion.button>
        </div>
      </motion.div>
    )
  }

  // ── Out of Hearts ───────────────────────────────────────────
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

        <h1 className="text-3xl font-black tracking-tight text-center" style={{ color: '#EF4444' }}>
          Out of Hearts
        </h1>
        <p className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Practice more to refill your hearts and try again.
        </p>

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
              background: 'var(--color-surface-card)',
              color: 'var(--color-text-secondary)',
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
  const maxresThumb = `https://img.youtube.com/vi/${song.youtubeId}/maxresdefault.jpg`

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 30% 50%, color-mix(in srgb, ${albumColor} 30%, #0F0C29), #0F0C29 70%)`,
        transition: 'background 1.2s ease',
      }}
    >
      {/* ── Full-width header — hides on lyric scroll-down ── */}
      <motion.div
        initial={false}
        animate={headerVisible ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        style={{ overflow: 'hidden' }}
        className="shrink-0"
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => router.push(`/learn/${song.id}`)}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)', color: '#F0EDFF' }}
          >
            ←
          </motion.button>

          <div className="flex flex-col items-center flex-1 mx-3 min-w-0">
            <span className="text-sm font-bold truncate max-w-full" style={{ color: '#F0EDFF' }}>
              {song.title}
            </span>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {song.artist}
            </span>
          </div>

          <div
            className="flex items-center gap-1 rounded-full px-3 py-1.5 shrink-0"
            style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)' }}
          >
            <span className="text-sm">⭐</span>
            <span className="text-sm font-black stat-num" style={{ color: '#F59E0B' }}>{xpEarned}</span>
          </div>
        </div>
      </motion.div>

      {/* ── Content area: side-by-side on desktop ── */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">

        {/* ── LEFT PANEL: player ── */}
        <div className="shrink-0 md:w-[38%] md:flex md:flex-col md:justify-center md:px-6 md:py-4 md:gap-4">

          {/* Mobile pill — thumbnail with song info overlay */}
          <div className="md:hidden px-4 pb-2">
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                height: 72,
                opacity: isExerciseOpen ? 0.45 : 1,
                transition: 'opacity 0.3s ease',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={maxresThumb}
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to right, rgba(15,12,41,0.25) 0%, rgba(15,12,41,0.88) 55%)' }}
              />
              <div className="absolute inset-0 flex items-center px-3 gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={maxresThumb}
                  alt=""
                  className="w-10 h-10 rounded-xl object-cover shrink-0"
                  style={{ border: '1px solid rgba(255,255,255,0.15)' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{song.title}</p>
                  <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.55)' }}>{song.artist}</p>
                </div>
                {phase === 'playing' && (
                  <span className="text-base shrink-0 mr-1" style={{ color: 'var(--color-primary-light)' }}>♫</span>
                )}
              </div>
            </div>
          </div>

          {/* Single YouTubePlayer instance — shown on desktop, off-screen on mobile */}
          <div
            style={isDesktop ? {
              borderRadius: '1rem',
              overflow: 'hidden',
              border: '1px solid var(--color-surface-border)',
              opacity: isExerciseOpen ? 0.4 : 1,
              transition: 'opacity 0.3s ease',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              transform: 'perspective(800px) rotateY(1deg) rotateX(-1deg)',
            } : {
              position: 'fixed',
              top: -9999,
              left: -9999,
              width: 200,
              height: 112,
              overflow: 'hidden',
              opacity: 0,
              pointerEvents: 'none',
            }}
          >
            <YouTubePlayer
              videoId={song.youtubeId}
              lyricLines={lines}
              currentLineIndex={currentLineIndex}
              isPlaying={phase === 'playing'}
              onReady={(ref: PlayerRef) => setPlayerRef(ref)}
              onLineTrigger={onLineTrigger}
            />
          </div>

          {/* Desktop: song metadata below player */}
          {isDesktop && (
            <div className="px-1">
              <h2 className="text-2xl font-black leading-tight" style={{ color: '#F0EDFF' }}>
                {song.title}
              </h2>
              <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>
                {song.artist}
              </p>
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL: lyrics ── */}
        <div
          className="flex-1 overflow-hidden relative"
          style={{
            filter: isExerciseOpen ? 'blur(4px)' : 'none',
            transition: 'filter 0.3s ease',
          }}
        >
          <LyricDisplay
            lines={lines}
            currentLineIndex={currentLineIndex}
            onReplayLine={handleReplayLine}
            targetLang={user?.activePair?.to ?? 'es'}
            onScrollChange={(down) => setHeaderVisible(!down)}
          />
        </div>
      </div>

      {/* ── Replay pill — hides during exercise, amber pulse on tap ── */}
      <AnimatePresence>
        {!isExerciseOpen && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            whileTap={{ scale: 0.93 }}
            onClick={handleReplayLine}
            className="fixed bottom-4 left-4 z-20 flex items-center gap-2 rounded-full px-4 py-2 text-sm"
            style={{
              background: replayPulse ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: replayPulse ? '1px solid rgba(245,158,11,0.7)' : '1px solid rgba(255,255,255,0.12)',
              color: replayPulse ? '#F59E0B' : 'var(--color-text-secondary)',
              boxShadow: replayPulse ? '0 0 14px rgba(245,158,11,0.3)' : 'none',
              transition: 'border-color 0.35s ease, color 0.35s ease, background 0.35s ease, box-shadow 0.35s ease',
            }}
          >
            <span>↺</span>
            <span>Replay line</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Exercise overlay ── */}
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
