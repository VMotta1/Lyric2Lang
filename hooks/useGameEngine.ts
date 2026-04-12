'use client'

import { useState, useRef, useCallback } from 'react'
import type { AnyExercise, GamePhase, LyricLine, LanguagePair, SessionAnswer } from '@/types'
import { generateExercise, getExerciseType, preloadExercises } from '@/lib/claude-client'
import { calculateXP } from '@/lib/xp'
import { useStore } from '@/lib/store'

// ============================================================
// useGameEngine
// Core game state machine. Drives the full exercise loop:
//   playing → exercise → feedback → playing → ... → complete
//
// The YouTube player is controlled externally via the playerRef
// passed in from YouTubePlayer. The engine tells the player what
// to do (seekTo, play, pause) through the ref's imperative API.
// ============================================================

export interface PlayerRef {
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getPlayerState: () => number
}

export interface GameEngineState {
  phase: GamePhase
  currentLineIndex: number
  currentExercise: AnyExercise | null
  combo: number
  xpEarned: number
  answers: SessionAnswer[]
  lastAnswerCorrect: boolean | null
  lastXPAwarded: number
}

export interface GameEngineActions {
  // Called once when the play page mounts with loaded lyric lines
  initSession: (lines: LyricLine[], pair: LanguagePair, songId: string) => void
  // Called by the YouTube polling loop when a line timestamp is hit
  onLineTrigger: (lineIndex: number) => void
  // Called when the user submits an answer
  submitAnswer: (answer: string | string[]) => void
  // Called after feedback animation completes — resumes playback
  dismissFeedback: () => void
  // Called by the replay button — seeks back without re-triggering exercise
  replayLine: () => void
  // Attach the YouTube player ref
  setPlayerRef: (ref: PlayerRef | null) => void
}

const INITIAL_STATE: GameEngineState = {
  phase: 'playing',
  currentLineIndex: -1,
  currentExercise: null,
  combo: 0,
  xpEarned: 0,
  answers: [],
  lastAnswerCorrect: null,
  lastXPAwarded: 0,
}

export function useGameEngine(): [GameEngineState, GameEngineActions] {
  const { updateXP, loseHeart, user } = useStore()

  const playerRef   = useRef<PlayerRef | null>(null)
  const linesRef    = useRef<LyricLine[]>([])
  const pairRef     = useRef<LanguagePair>({ from: 'en', to: 'es' })
  const songIdRef   = useRef<string>('')
  // Track which lines have already triggered an exercise to avoid double-fire
  const triggeredRef = useRef<Set<number>>(new Set())

  const [state, setStateRaw] = useState<GameEngineState>(INITIAL_STATE)
  // Mirror of state accessible outside updater callbacks — avoids calling
  // external setState (Zustand) inside a React setState updater (React 19 violation).
  const stateRef = useRef<GameEngineState>(INITIAL_STATE)

  function setState(updater: GameEngineState | ((prev: GameEngineState) => GameEngineState)) {
    if (typeof updater === 'function') {
      setStateRaw(prev => {
        const next = updater(prev)
        stateRef.current = next
        return next
      })
    } else {
      stateRef.current = updater
      setStateRaw(updater)
    }
  }

  // ── setPlayerRef ─────────────────────────────────────────────

  const setPlayerRef = useCallback((ref: PlayerRef | null) => {
    playerRef.current = ref
  }, [])

  // ── initSession ───────────────────────────────────────────────
  // Called once on play page mount. Kicks off preloading.

  const initSession = useCallback((
    lines: LyricLine[],
    pair: LanguagePair,
    songId: string,
  ) => {
    linesRef.current    = lines
    pairRef.current     = pair
    songIdRef.current   = songId
    triggeredRef.current = new Set()

    setState({
      phase: 'playing',
      currentLineIndex: -1,
      currentExercise: null,
      combo: 0,
      xpEarned: 0,
      answers: [],
      lastAnswerCorrect: null,
      lastXPAwarded: 0,
    })

    // Pre-generate exercises for the first 3 lines in the background
    preloadExercises(songId, lines, pair, 3).catch(console.warn)
  }, [])

  // ── onLineTrigger ─────────────────────────────────────────────
  // Called by the polling loop when currentTime >= line timestamp.
  // Pauses the video and loads the exercise for that line.

  const onLineTrigger = useCallback(async (lineIndex: number) => {
    // Guard: don't trigger the same line twice
    if (triggeredRef.current.has(lineIndex)) return
    triggeredRef.current.add(lineIndex)

    const lines  = linesRef.current
    const pair   = pairRef.current
    const songId = songIdRef.current

    if (lineIndex >= lines.length) return

    // Pause the video immediately
    playerRef.current?.pauseVideo()

    setState(prev => ({ ...prev, phase: 'exercise', currentLineIndex: lineIndex }))

    // Load the exercise (likely already cached from preload)
    try {
      const exercise = await generateExercise(songId, lines[lineIndex], lineIndex, pair)
      setState(prev => ({ ...prev, currentExercise: exercise }))

      // Background-preload the next 2 exercises while user answers this one
      const next = lines.slice(lineIndex + 1, lineIndex + 3)
      next.forEach((line, i) => {
        generateExercise(songId, line, lineIndex + 1 + i, pair).catch(console.warn)
      })
    } catch (err) {
      console.error('[GameEngine] Failed to load exercise:', err)
      // Skip this line if exercise generation fails completely
      resumeFromLine(lineIndex + 1)
    }
  }, [])

  // ── submitAnswer ──────────────────────────────────────────────
  // Evaluates the user's answer, fires XP/heart events, sets feedback phase.
  // Side effects (updateXP / loseHeart) are called OUTSIDE the setState updater
  // to comply with React 19's rule against external state writes inside updaters.

  const submitAnswer = useCallback((answer: string | string[]) => {
    const prev = stateRef.current
    if (!prev.currentExercise) return

    const correct   = evaluateAnswer(prev.currentExercise, answer)
    const newCombo  = correct ? prev.combo + 1 : 0
    const xp        = calculateXP(prev.currentExercise.type, correct, newCombo)

    // Side effects outside setState — React 19 safe
    if (correct) {
      updateXP(xp)
    } else {
      loseHeart()
    }

    const sessionAnswer: SessionAnswer = {
      exerciseId: prev.currentExercise.id,
      correct,
      timeToAnswer: 0,
      xpAwarded: xp,
    }

    setState({
      ...prev,
      phase: 'feedback',
      combo: newCombo,
      xpEarned: prev.xpEarned + xp,
      answers: [...prev.answers, sessionAnswer],
      lastAnswerCorrect: correct,
      lastXPAwarded: xp,
    })
  }, [updateXP, loseHeart])

  // ── dismissFeedback ───────────────────────────────────────────
  // Called after the feedback animation completes.
  // Checks hearts then resumes from the next line.

  const dismissFeedback = useCallback(() => {
    setState(prev => {
      const hearts = user?.hearts ?? 5

      // Out of hearts — end session early
      if (hearts <= 0) {
        return { ...prev, phase: 'out-of-hearts' }
      }

      const nextIndex = prev.currentLineIndex + 1
      const lines = linesRef.current

      // All lines done — session complete
      if (nextIndex >= lines.length) {
        return { ...prev, phase: 'complete' }
      }

      // Resume playing from where the video was paused — let it play
      // naturally to the next line's timestamp so the poll triggers it.
      setTimeout(() => {
        playerRef.current?.playVideo()
      }, 100)

      return { ...prev, phase: 'playing', currentExercise: null }
    })
  }, [user?.hearts])

  // ── replayLine ────────────────────────────────────────────────
  // Seeks back to the current line's timestamp and plays again.
  // Does NOT re-trigger the exercise (triggeredRef already has this index).

  const replayLine = useCallback(() => {
    setState(prev => {
      if (prev.currentLineIndex < 0) return prev
      const line = linesRef.current[prev.currentLineIndex]
      if (!line) return prev

      playerRef.current?.seekTo(line.timestamp, true)
      playerRef.current?.playVideo()

      return prev
    })
  }, [])

  // ── resumeFromLine ────────────────────────────────────────────
  // Seeks to a line's timestamp and starts playing.
  // Called after exercise dismissal.

  function resumeFromLine(lineIndex: number) {
    const line = linesRef.current[lineIndex]
    if (!line) return

    setTimeout(() => {
      playerRef.current?.seekTo(line.timestamp, true)
      playerRef.current?.playVideo()
    }, 100) // small delay to let React flush state before play
  }

  const actions: GameEngineActions = {
    initSession,
    onLineTrigger,
    submitAnswer,
    dismissFeedback,
    replayLine,
    setPlayerRef,
  }

  return [state, actions]
}

// ── evaluateAnswer ────────────────────────────────────────────
// Checks a user's answer against the exercise's correct answer(s).
// Handles all exercise types.

function evaluateAnswer(exercise: AnyExercise, answer: string | string[]): boolean {
  switch (exercise.type) {
    case 'word-match':
      // WordMatch auto-submits only when all pairs are matched correctly
      return answer === 'all-matched'

    case 'translate-sentence': {
      const correct = exercise.correctOrder
      const given   = Array.isArray(answer) ? answer : [answer]
      return (
        given.length === correct.length &&
        given.every((w, i) => w.toLowerCase().trim() === correct[i].toLowerCase().trim())
      )
    }

    case 'fill-blank': {
      const given   = Array.isArray(answer) ? answer[0] : answer
      const correct = exercise.answers[0]
      return given.toLowerCase().trim() === correct.toLowerCase().trim()
    }

    case 'listening': {
      const given = Array.isArray(answer) ? answer[0] : answer
      return given.toLowerCase().trim() === exercise.correctOption.toLowerCase().trim()
    }

    case 'lightning-round':
      // LightningRound manages its own scoring; answer is the final score
      return true

    default:
      return false
  }
}
