'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { DEMO_SONGS } from '@/data/songs'
import { useStore } from '@/lib/store'
import type { Language } from '@/types'

// ============================================================
// Song Overview Page — Reform transformation
// Full-bleed hero with gradient overlay, flip vocab cards,
// glowing XP badge, cinematic Start Lesson CTA.
// ============================================================

const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷',
}
const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English', es: 'Spanish', fr: 'French',
}

interface FlipCardProps {
  source: string
  target: string
  partOfSpeech: string
}

function FlipCard({ source, target, partOfSpeech }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)

  return (
    <motion.button
      onClick={() => setFlipped(f => !f)}
      className="shrink-0 rounded-xl overflow-hidden"
      style={{
        width: 110,
        height: 72,
        perspective: 600,
        position: 'relative',
      }}
      whileTap={{ scale: 0.96 }}
    >
      <AnimatePresence initial={false} mode="wait">
        {!flipped ? (
          <motion.div
            key="front"
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl px-2"
            style={{
              background: 'var(--color-surface-card)',
              border: '1px solid var(--color-surface-border)',
            }}
          >
            <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {source}
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: 'rgba(107,99,160,0.3)', color: 'var(--color-text-muted)' }}
            >
              {partOfSpeech}
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="back"
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 flex items-center justify-center rounded-xl px-2"
            style={{
              background: 'rgba(124,58,237,0.18)',
              border: '1px solid rgba(124,58,237,0.45)',
            }}
          >
            <span className="text-sm font-semibold text-center" style={{ color: 'var(--color-primary-light)' }}>
              {target}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

interface Props {
  params: Promise<{ songId: string }>
}

export default function SongOverviewPage({ params }: Props) {
  const { songId } = use(params)
  const router = useRouter()
  const user = useStore(s => s.user)

  const song = DEMO_SONGS.find(s => s.id === songId)

  if (!song) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <p style={{ color: 'var(--color-text-muted)' }}>Song not found.</p>
        <button onClick={() => router.back()} style={{ color: 'var(--color-primary-light)' }}>← Back</button>
      </div>
    )
  }

  const maxresThumb = `https://img.youtube.com/vi/${song.youtubeId}/maxresdefault.jpg`
  const progress = user?.progress[song.id]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex flex-col pb-32"
      style={{ background: 'var(--color-surface)' }}
    >
      {/* Hero — full-bleed with gradient */}
      <div className="relative w-full overflow-hidden" style={{ minHeight: 280 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={maxresThumb}
          alt={song.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Gradient overlay: transparent at top → solid surface at bottom */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, rgba(15,12,41,0.25) 0%, rgba(15,12,41,0.6) 50%, #0F0C29 100%)',
          }}
        />

        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(8px)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          ←
        </button>

        {/* Song info overlay — bottom of hero */}
        <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
          {/* Artist + language badge */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{LANGUAGE_FLAGS[song.language]}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)' }}
            >
              {LANGUAGE_NAMES[song.language]}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
              style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)' }}
            >
              {song.difficulty}
            </span>
          </div>
          <h1
            className="text-4xl font-black tracking-tight text-white leading-tight"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
          >
            {song.title}
          </h1>
          <p className="text-base mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {song.artist}
          </p>
        </div>
      </div>

      {/* XP available badge */}
      <div className="px-5 mt-5 flex items-center justify-between">
        <div
          className="flex items-center gap-2 rounded-full px-4 py-2"
          style={{
            background: 'rgba(245,158,11,0.12)',
            border: '1px solid rgba(245,158,11,0.3)',
            boxShadow: '0 0 12px rgba(245,158,11,0.2)',
          }}
        >
          <span style={{ color: '#F59E0B' }}>⭐</span>
          <span className="font-black stat-num text-lg" style={{ color: '#F59E0B' }}>
            {song.totalXP} XP
          </span>
          <span className="text-xs" style={{ color: 'rgba(245,158,11,0.7)' }}>available</span>
        </div>
        {progress && (
          <div className="text-right">
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Best Score</p>
            <p className="text-lg font-bold" style={{ color: '#10B981' }}>{progress.highScore}</p>
          </div>
        )}
      </div>

      {/* Vocabulary flip cards — horizontal scroll */}
      <div className="mt-5">
        <p className="section-label px-5 mb-3">What You&apos;ll Learn</p>
        <div className="flex gap-3 px-5 overflow-x-auto no-scrollbar pb-1">
          {song.vocabularyPreview.map((vocab, i) => (
            <FlipCard
              key={i}
              source={vocab.source}
              target={vocab.target}
              partOfSpeech={vocab.partOfSpeech}
            />
          ))}
        </div>
        <p className="text-xs px-5 mt-2" style={{ color: 'var(--color-text-muted)' }}>
          Tap cards to see translations
        </p>
      </div>

      {/* Exercise types */}
      <div className="px-5 mt-5">
        <p className="section-label mb-3">What You&apos;ll Practice</p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Word Match', icon: '🔤' },
            { label: 'Translate', icon: '✍️' },
            { label: 'Fill Blank', icon: '📝' },
            { label: 'Listening', icon: '👂' },
            { label: 'Lightning ⚡', icon: '' },
          ].map(({ label, icon }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 transition-all duration-150"
              style={{
                background: 'var(--color-surface-card)',
                border: '1px solid var(--color-surface-border)',
              }}
            >
              {icon && <span>{icon}</span>}
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Start CTA */}
      <div
        className="fixed bottom-0 left-0 right-0 px-5 pb-6 pt-4 z-20"
        style={{ background: 'linear-gradient(to top, #0F0C29 70%, transparent)' }}
      >
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push(`/learn/${song.id}/play`)}
          className="w-full rounded-2xl py-4 text-lg font-bold flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            color: '#fff',
            boxShadow: '0 4px 20px rgba(124,58,237,0.45)',
          }}
        >
          <span>▶</span>
          {progress?.completed ? 'Play Again' : 'Start Lesson'}
        </motion.button>
      </div>
    </motion.div>
  )
}
