'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Song, Language } from '@/types'

// ============================================================
// SongCard — Reform transformation
// Cinematic thumbnail fills card, dark gradient overlay,
// artist name + flag prominent, hover border → primary.
// ============================================================

const DIFFICULTY_COLORS = {
  beginner:     { bg: 'rgba(16,185,129,0.85)',  label: 'Beginner' },
  intermediate: { bg: 'rgba(245,158,11,0.85)',  label: 'Intermediate' },
  advanced:     { bg: 'rgba(239,68,68,0.85)',   label: 'Advanced' },
}

const LANGUAGE_FLAGS: Record<Language, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷',
}

interface Props {
  song: Pick<Song, 'id' | 'title' | 'artist' | 'language' | 'youtubeId' | 'difficulty' | 'thumbnailUrl' | 'demoable' | 'totalXP'>
  size?: 'default' | 'featured'
}

export default function SongCard({ song, size = 'default' }: Props) {
  const diff  = DIFFICULTY_COLORS[song.difficulty]
  const thumb = song.thumbnailUrl || `https://img.youtube.com/vi/${song.youtubeId}/hqdefault.jpg`

  const inner = (
    <div
      className="relative rounded-2xl overflow-hidden card-hover"
      style={{
        background: 'var(--color-surface-card)',
        border: '1px solid var(--color-surface-border)',
        height: size === 'featured' ? 180 : 160,
      }}
    >
      {/* Thumbnail fills entire card */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb}
        alt={song.title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />

      {/* Dark gradient overlay */}
      <div className="absolute inset-0 thumb-overlay" />

      {/* Locked overlay */}
      {!song.demoable && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-1"
          style={{ background: 'rgba(10,8,40,0.78)', backdropFilter: 'blur(3px)' }}
        >
          <span className="text-3xl">🔒</span>
          <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Coming Soon
          </span>
        </div>
      )}

      {/* Difficulty badge — top left */}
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

      {/* Language flag — top right */}
      <div className="absolute top-2 right-2 text-xl">
        {LANGUAGE_FLAGS[song.language]}
      </div>

      {/* Artist + title + XP — bottom of card */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p
          className="text-base font-bold leading-tight text-white truncate"
          style={{ textShadow: '0 1px 8px rgba(0,0,0,0.6)' }}
        >
          {song.artist}
        </p>
        <p className="text-xs truncate mt-0.5" style={{ color: 'rgba(255,255,255,0.7)' }}>
          {song.title}
        </p>
        {song.demoable && song.totalXP > 0 && (
          <p className="text-xs mt-1 font-medium" style={{ color: '#F59E0B' }}>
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
