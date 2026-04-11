'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import type { PlayerRef } from '@/hooks/useGameEngine'
import type { LyricLine } from '@/types'

// ============================================================
// YouTubePlayer
// Wraps react-youtube with the game engine's polling loop.
// Must be client-only (YouTube iframe uses window).
//
// Polling loop: every 200ms, checks if currentTime has reached
// the next lyric line's timestamp. When it does, calls
// onLineTrigger(lineIndex) which pauses video + loads exercise.
//
// iOS autoplay note: iOS Safari blocks programmatic play() unless
// triggered by a user gesture. If playVideo() is called but the
// player stays paused after 300ms, we set autoplayBlocked=true
// which renders a visible "Tap to Resume" button.
// ============================================================

// Lazy-load react-youtube (uses window — no SSR)
const YouTube = dynamic(() => import('react-youtube'), { ssr: false })

interface YouTubePlayerProps {
  videoId: string
  lyricLines: LyricLine[]
  currentLineIndex: number
  isPlaying: boolean   // game engine phase is 'playing'
  onReady: (ref: PlayerRef) => void
  onLineTrigger: (lineIndex: number) => void
}

export default function YouTubePlayer({
  videoId,
  lyricLines,
  currentLineIndex,
  isPlaying,
  onReady,
  onLineTrigger,
}: YouTubePlayerProps) {
  const playerRef        = useRef<PlayerRef | null>(null)
  const intervalRef      = useRef<ReturnType<typeof setInterval> | null>(null)
  const autoplayBlocked  = useRef(false)
  const resumeNeeded     = useRef(false)

  // ── Polling Loop ────────────────────────────────────────────
  // Starts when phase is 'playing', stops otherwise.

  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      const player = playerRef.current
      if (!player) return

      const currentTime = player.getCurrentTime()

      // Trigger exercise for the next line AFTER it finishes playing
      // (i.e. when currentTime reaches the end of that line).
      // endTimestamp = start of the line after it, so the user hears
      // the full lyric before the exercise card appears.
      const nextLineIndex = currentLineIndex + 1
      const nextLine = lyricLines[nextLineIndex]

      const midpoint = nextLine
        ? nextLine.timestamp + (nextLine.endTimestamp - nextLine.timestamp) * 0.5
        : Infinity

      if (nextLine && currentTime >= midpoint) {
        onLineTrigger(nextLineIndex)
      }
    }, 200)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isPlaying, currentLineIndex, lyricLines, onLineTrigger])

  // ── Player Ready ────────────────────────────────────────────
  // Start playing immediately so the polling loop can fire naturally.

  const handleReady = useCallback((event: { target: PlayerRef }) => {
    playerRef.current = event.target
    onReady(event.target)
    resumeNeeded.current = true
    event.target.playVideo()
  }, [onReady])

  // ── iOS Autoplay Detection ──────────────────────────────────
  // After a playVideo() call, check 300ms later if still paused.
  // YouTube player states: -1=unstarted, 0=ended, 1=playing, 2=paused, 3=buffering, 5=cued

  const handleStateChange = useCallback((event: { data: number }) => {
    const PLAYING  = 1
    const PAUSED   = 2

    if (event.data === PLAYING) {
      autoplayBlocked.current = false
      resumeNeeded.current    = false
    }

    if (event.data === PAUSED && resumeNeeded.current) {
      // Paused right after we called playVideo() — iOS blocked it
      autoplayBlocked.current = true
    }
  }, [])

  // ── Manual Resume (iOS fallback) ────────────────────────────

  const handleManualResume = useCallback(() => {
    autoplayBlocked.current = false
    resumeNeeded.current    = false
    playerRef.current?.playVideo()
  }, [])

  const opts = {
    width: '100%',
    playerVars: {
      autoplay: 0 as const,
      controls: 0 as const,    // hide YouTube controls — game engine drives playback
      modestbranding: 1 as const,
      rel: 0 as const,
      fs: 0 as const,
      iv_load_policy: 3 as const,
    },
  }

  return (
    <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="w-full h-full"
        iframeClassName="w-full h-full"
      />

      {/* iOS autoplay blocked — show tap-to-resume overlay */}
      {autoplayBlocked.current && (
        <button
          onClick={handleManualResume}
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        >
          <div
            className="rounded-full w-16 h-16 flex items-center justify-center"
            style={{ background: 'var(--color-primary)' }}
          >
            <span className="text-2xl">▶</span>
          </div>
        </button>
      )}
    </div>
  )
}
