'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { AnyExercise, GamePhase } from '@/types'
import WordMatch from '@/components/exercises/WordMatch'
import TranslateSentence from '@/components/exercises/TranslateSentence'
import FillInBlank from '@/components/exercises/FillInBlank'
import ListeningExercise from '@/components/exercises/ListeningExercise'
import LightningRound from '@/components/exercises/LightningRound'
import CorrectFeedback from '@/components/ui/CorrectFeedback'
import WrongFeedback from '@/components/ui/WrongFeedback'

// ============================================================
// ExerciseOverlay — Reform transformation
// Spring slide-up, inner purple glow border, tall touch targets,
// correct green flood + checkmark scale, wrong red + shake.
// ============================================================

interface Props {
  phase: GamePhase
  exercise: AnyExercise | null
  hearts: number
  combo: number
  lastAnswerCorrect: boolean | null
  lastXPAwarded: number
  onSubmitAnswer: (answer: string | string[]) => void
  onDismissFeedback: () => void
  onReplayLine: () => void
  onReplayAudio: () => void
}

function getCorrectAnswerText(exercise: AnyExercise): string {
  switch (exercise.type) {
    case 'word-match':         return 'All pairs matched correctly'
    case 'translate-sentence': return exercise.correctOrder.join(' ')
    case 'fill-blank':         return exercise.answers[0] ?? ''
    case 'listening':          return exercise.correctOption
    case 'lightning-round':    return ''
    default:                   return ''
  }
}

export default function ExerciseOverlay({
  phase,
  exercise,
  hearts,
  combo,
  lastAnswerCorrect,
  lastXPAwarded,
  onSubmitAnswer,
  onDismissFeedback,
  onReplayLine,
  onReplayAudio,
}: Props) {
  const isVisible = (phase === 'exercise' || phase === 'feedback') && exercise !== null

  return (
    <>
      {/* Feedback layers */}
      {phase === 'feedback' && exercise && lastAnswerCorrect === true && (
        <CorrectFeedback
          xp={lastXPAwarded}
          combo={combo}
          visible={true}
          onDone={onDismissFeedback}
        />
      )}
      {phase === 'feedback' && exercise && lastAnswerCorrect === false && (
        <WrongFeedback
          visible={true}
          correctAnswer={getCorrectAnswerText(exercise)}
          onDone={onDismissFeedback}
        />
      )}

      {/* Overlay panel — spring slide-up */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-30 rounded-t-3xl overflow-hidden"
            style={{
              background: 'var(--color-surface-card)',
              borderTop: '1px solid rgba(124,58,237,0.3)',
              maxHeight: '85vh',
              boxShadow: 'inset 0 1px 0 rgba(124,58,237,0.3), 0 -8px 40px rgba(0,0,0,0.6)',
            }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 22, stiffness: 280 }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: 'var(--color-surface-border)' }}
              />
            </div>

            {/* Header: hearts + replay + combo */}
            <div
              className="flex items-center justify-between px-5 pt-2 pb-3 shrink-0"
              style={{ borderBottom: '1px solid var(--color-surface-border)' }}
            >
              {/* Hearts — with numeric fallback for clarity */}
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-lg leading-none" style={{ opacity: i < hearts ? 1 : 0.2 }}>
                    ❤️
                  </span>
                ))}
              </div>

              {/* Replay button */}
              <motion.button
                whileTap={{ scale: 0.93 }}
                onClick={onReplayLine}
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  color: 'var(--color-text-secondary)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <span>↺</span> Replay
              </motion.button>

              {/* Combo badge */}
              <div className="w-16 text-right">
                {combo >= 2 && (
                  <motion.span
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="text-sm font-bold"
                    style={{
                      color: combo >= 10 ? '#EF4444'
                           : combo >= 5  ? '#F97316'
                           : '#F59E0B',
                    }}
                  >
                    🔥 x{combo}
                  </motion.span>
                )}
              </div>
            </div>

            {/* Exercise content */}
            <div className="overflow-y-auto p-5" style={{ maxHeight: 'calc(85vh - 64px)' }}>
              {exercise && phase === 'exercise' && (
                <>
                  {exercise.type === 'word-match' && (
                    <WordMatch exercise={exercise} onSubmit={onSubmitAnswer} />
                  )}
                  {exercise.type === 'translate-sentence' && (
                    <TranslateSentence exercise={exercise} onSubmit={ans => onSubmitAnswer(ans)} />
                  )}
                  {exercise.type === 'fill-blank' && (
                    <FillInBlank exercise={exercise} onSubmit={onSubmitAnswer} />
                  )}
                  {exercise.type === 'listening' && (
                    <ListeningExercise exercise={exercise} onSubmit={onSubmitAnswer} onReplayAudio={onReplayAudio} />
                  )}
                  {exercise.type === 'lightning-round' && (
                    <LightningRound exercise={exercise} onSubmit={onSubmitAnswer} />
                  )}
                </>
              )}

              {/* Feedback phase: keep exercise frozen */}
              {exercise && phase === 'feedback' && (
                <div style={{ opacity: 0.45, pointerEvents: 'none' }}>
                  {exercise.type === 'word-match' && <WordMatch exercise={exercise} onSubmit={() => {}} />}
                  {exercise.type === 'translate-sentence' && <TranslateSentence exercise={exercise} onSubmit={() => {}} />}
                  {exercise.type === 'fill-blank' && <FillInBlank exercise={exercise} onSubmit={() => {}} />}
                  {exercise.type === 'listening' && <ListeningExercise exercise={exercise} onSubmit={() => {}} onReplayAudio={() => {}} />}
                  {exercise.type === 'lightning-round' && <LightningRound exercise={exercise} onSubmit={() => {}} />}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
