'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Song, Language } from '@/types'

// ============================================================
// SongCard
// Used in Library and Dashboard.
// Demoable songs: tappable, shows thumbnail + metadata.
// Locked songs: dark overlay + padlock + "Coming Soon".
// ============================================================

const DIFFICULTY_COLORS = {
  beginner:     { bg: 'var(--color-accent-dark)',   label: 'Beginner' },
  intermediate: { bg: 'var(--color-xp-dark)',       label: 'Intermediate' },
  advanced:     { bg: 'var(--color-danger-dark)',   label: 'Advanced' },
}

const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷',
}

interface Props {
  song: Pick<Song, 'id' | 'title' | 'artist' | 'language' | 'youtubeId' | 'difficulty' | 'thumbnailUrl' | 'demoable' | 'totalXP'>
  size?: 'default' | 'featured'
}

export default function SongCard({ song, size = 'default' }: Props) {
  const diff   = DIFFICULTY_COLORS[song.difficulty]
  const thumb  = song.thumbnailUrl || `https://img.youtube.com/vi/${song.youtubeId}/hqdefault.jpg`

  const inner = (
    <div
      className="relative rounded-2xl overflow-hidden shadow-card"
      style={{ background: 'var(--color-surface-card)', border: '1px solid var(--color-surface-border)' }}
    >
      {/* Thumbnail */}
      <div className={`relative w-full overflow-hidden ${size === 'featured' ? 'h-40' : 'h-28'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={song.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Locked overlay */}
        {!song.demoable && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-1"
            style={{ background: 'rgba(10,8,40,0.75)', backdropFilter: 'blur(2px)' }}
          >
            <span className="text-3xl">🔒</span>
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Coming Soon
            </span>
          </div>
        )}

        {/* Difficulty badge */}
        {song.demoable && (
          <div className="absolute top-2 left-2">
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: diff.bg, color: '#fff' }}
            >
              {diff.label}
            </span>
          </div>
        )}

        {/* Language flag */}
        <div className="absolute top-2 right-2 text-xl">
          {LANGUAGE_FLAGS[song.language]}
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-0.5">
        <p
          className="text-sm font-semibold leading-tight truncate"
          style={{ color: song.demoable ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
        >
          {song.title}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
          {song.artist}
        </p>
        {song.demoable && song.totalXP > 0 && (
          <p className="text-xs mt-1 font-medium" style={{ color: 'var(--color-xp)' }}>
            ⭐ {song.totalXP} XP
          </p>
        )}
      </div>
    </div>
  )

  if (!song.demoable) return <div className="cursor-default">{inner}</div>

  return (
    <motion.div whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
      <Link href={`/learn/${song.id}`} className="block">
        {inner}
      </Link>
    </motion.div>
  )
}
