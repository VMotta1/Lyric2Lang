'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { DEMO_SONGS } from '@/data/songs'
import { useStore } from '@/lib/store'
import type { Language } from '@/types'

// ============================================================
// Song Overview Page  /learn/[songId]
// Hero image, vocabulary preview, exercise types, XP, Start CTA.
// ============================================================

const EXERCISE_ICONS: Record<string, string> = {
  'Word Match':           '🔤',
  'Translate Sentence':   '✍️',
  'Fill in the Blank':    '📝',
  'Listening':            '👂',
  'Lightning Round':      '⚡',
}

const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷',
}

const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English', es: 'Spanish', fr: 'French',
}

interface Props {
  params: Promise<{ songId: string }>
}

export default function SongOverviewPage({ params }: Props) {
  const { songId } = use(params)
  const router = useRouter()
  const user   = useStore(s => s.user)

  const song = DEMO_SONGS.find(s => s.id === songId)

  if (!song) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <p style={{ color: 'var(--color-text-muted)' }}>Song not found.</p>
        <button onClick={() => router.back()} style={{ color: 'var(--color-primary-light)' }}>← Back</button>
      </div>
    )
  }

  const thumb = `https://img.youtube.com/vi/${song.youtubeId}/hqdefault.jpg`
  const progress = user?.progress[song.id]

  return (
    <div className="flex flex-col pb-8">
      {/* Hero */}
      <div className="relative w-full h-48 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb} alt={song.title} className="w-full h-full object-cover" />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, transparent 30%, var(--color-surface) 100%)' }}
        />
        <button
          onClick={() => router.back()}
          className="absolute top-4 left-4 w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <span style={{ color: '#fff' }}>←</span>
        </button>
      </div>

      {/* Title + meta */}
      <div className="px-5 -mt-6 relative z-10 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{LANGUAGE_FLAGS[song.language]}</span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-muted)' }}>
            {LANGUAGE_NAMES[song.language]}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-muted)' }}>
            {song.difficulty}
          </span>
        </div>
        <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>{song.title}</h1>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{song.artist}</p>
      </div>

      {/* XP available */}
      <div className="mx-5 mt-4 rounded-2xl p-4 flex items-center justify-between"
        style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}>
        <div>
          <p className="section-label mb-0.5">XP Available</p>
          <p className="text-2xl font-black stat-num text-gradient-xp">⭐ {song.totalXP}</p>
        </div>
        {progress && (
          <div className="text-right">
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Best Score</p>
            <p className="text-lg font-bold" style={{ color: 'var(--color-accent)' }}>{progress.highScore}</p>
          </div>
        )}
      </div>

      {/* Vocabulary preview */}
      <div className="px-5 mt-5">
        <p className="section-label mb-3">Vocabulary Preview</p>
        <div className="flex flex-col gap-2">
          {song.vocabularyPreview.slice(0, 6).map((vocab, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{ background: 'var(--color-surface-card)' }}
            >
              <span className="font-medium text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {vocab.source}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--color-surface)', color: 'var(--color-text-muted)' }}>
                  {vocab.partOfSpeech}
                </span>
                <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {vocab.target}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exercise types */}
      <div className="px-5 mt-5">
        <p className="section-label mb-3">What you&apos;ll practice</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(EXERCISE_ICONS).map(([label, icon]) => (
            <div
              key={label}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2"
              style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
            >
              <span>{icon}</span>
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Spacer so content doesn't hide behind sticky button */}
      <div className="h-24" />

      {/* Sticky Start CTA */}
      <div
        className="fixed bottom-0 left-0 right-0 px-5 pb-6 pt-3 z-20"
        style={{ background: 'linear-gradient(to top, var(--color-surface) 70%, transparent)' }}
      >
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push(`/learn/${song.id}/play`)}
          className="w-full rounded-2xl py-4 text-base font-bold"
          style={{
            background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
            color: '#fff',
            boxShadow: '0 4px 24px rgba(124,58,237,0.4)',
          }}
        >
          {progress?.completed ? '🔁 Play Again' : '▶ Start Lesson'}
        </motion.button>
      </div>
    </div>
  )
}
