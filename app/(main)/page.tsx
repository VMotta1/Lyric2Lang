'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import { DEMO_SONGS } from '@/data/songs'
import PageTransition from '@/components/layout/PageTransition'

// ============================================================
// Dashboard — Reform transformation
// Cinematic song cards, concept loop animation, stats row,
// language pill selector.
// ============================================================

const LANGUAGE_FLAGS: Record<string, string> = {
  en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷',
  de: '🇩🇪', pt: '🇵🇹', ja: '🇯🇵',
}
const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French',
  de: 'German', pt: 'Portuguese', ja: 'Japanese',
}

function ConceptAnimation() {
  return (
    <div
      className="flex items-center gap-2 rounded-xl px-3 py-2"
      style={{
        background: 'var(--color-surface-card)',
        border: '1px solid var(--color-surface-border)',
        width: 'fit-content',
      }}
    >
      {/* Album art side */}
      <div
        className="w-8 h-8 rounded-lg overflow-hidden shrink-0"
        style={{ background: 'var(--color-surface-border)' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://img.youtube.com/vi/WdSGEvDGZAo/default.jpg`}
          alt=""
          className="w-full h-full object-cover"
          aria-hidden
        />
      </div>

      {/* Arrow */}
      <span className="text-xs" style={{ color: 'var(--color-primary-light)' }}>→</span>

      {/* Word match mini preview */}
      <div className="flex flex-col gap-0.5">
        <div
          className="text-[10px] font-bold rounded px-1.5 py-0.5"
          style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--color-primary-light)' }}
        >
          ciudad = city
        </div>
        <div
          className="text-[10px] font-medium rounded px-1.5 py-0.5"
          style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}
        >
          ✓ sueño = dream
        </div>
      </div>
    </div>
  )
}

interface CinematicCardProps {
  song: typeof DEMO_SONGS[0]
}

function CinematicCard({ song }: CinematicCardProps) {
  const thumb = `https://img.youtube.com/vi/${song.youtubeId}/maxresdefault.jpg`
  return (
    <Link href={`/learn/${song.id}`} className="block">
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="relative rounded-2xl overflow-hidden card-hover"
        style={{
          height: 200,
          border: '1px solid var(--color-surface-border)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={song.title}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 thumb-overlay" />

        {/* Language flag — top right */}
        <div className="absolute top-3 right-3 text-2xl">{LANGUAGE_FLAGS[song.language]}</div>

        {/* Difficulty badge — top left */}
        <div className="absolute top-3 left-3">
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: song.difficulty === 'beginner' ? 'rgba(16,185,129,0.85)'
                : song.difficulty === 'intermediate' ? 'rgba(245,158,11,0.85)'
                : 'rgba(239,68,68,0.85)',
              color: '#fff',
            }}
          >
            {song.difficulty}
          </span>
        </div>

        {/* Artist + title bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-xl font-bold text-white leading-tight">{song.artist}</p>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.75)' }}>{song.title}</p>
          <p className="text-xs mt-1 font-medium" style={{ color: '#F59E0B' }}>⭐ {song.totalXP} XP</p>
        </div>
      </motion.div>
    </Link>
  )
}

export default function DashboardPage() {
  const user = useStore(s => s.user)
  const [activeLang, setActiveLang] = useState<string | null>(null)

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      </div>
    )
  }

  const langs = [...new Set(DEMO_SONGS.map(s => s.language))]
  const filteredLang = activeLang ?? user.activePair.to

  const featured = DEMO_SONGS
    .filter(s => s.language === filteredLang)
    .slice(0, 2)

  const displaySongs = featured.length >= 2
    ? featured
    : [...featured, ...DEMO_SONGS.filter(s => !featured.includes(s))].slice(0, 2)

  const completedCount = user.completedSongs.length

  const stats = [
    { label: 'Total XP',  value: user.xp.toLocaleString(), color: '#F59E0B' },
    { label: 'Level',     value: String(user.level),        color: 'var(--color-primary-light)' },
    { label: 'Streak',    value: `${user.streak}d`,         color: '#F97316' },
    { label: 'Done',      value: String(completedCount),    color: '#10B981' },
  ]

  return (
    <PageTransition className="flex flex-col pb-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-2 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
            Welcome back
          </p>
          <h1 className="text-3xl font-black tracking-tight text-gradient-primary">
            {user.username}
          </h1>
        </div>
        {/* Concept animation — communicates "music → learning" */}
        <ConceptAnimation />
      </div>

      {/* Stats horizontal scroll */}
      <div className="px-5 mt-3 flex gap-3 overflow-x-auto no-scrollbar">
        {stats.map(stat => (
          <div
            key={stat.label}
            className="rounded-xl p-3 flex flex-col items-center gap-0.5 shrink-0"
            style={{
              background: 'var(--color-surface-card)',
              border: '1px solid var(--color-surface-border)',
              minWidth: 72,
            }}
          >
            <span className="text-xl font-black stat-num" style={{ color: stat.color }}>
              {stat.value}
            </span>
            <span className="section-label">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Language pill selector */}
      <div className="px-5 mt-4 flex gap-2 overflow-x-auto no-scrollbar">
        {langs.map(lang => {
          const isActive = (activeLang ?? user.activePair.to) === lang
          return (
            <motion.button
              key={lang}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveLang(lang)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold shrink-0 transition-all duration-150"
              style={{
                background: isActive ? 'var(--color-primary)' : 'var(--color-surface-card)',
                color: isActive ? '#fff' : 'var(--color-text-muted)',
                border: isActive ? 'none' : '1px solid var(--color-surface-border)',
                boxShadow: isActive ? '0 2px 12px rgba(124,58,237,0.4)' : 'none',
              }}
            >
              <span>{LANGUAGE_FLAGS[lang]}</span>
              <span>{LANGUAGE_NAMES[lang]}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Featured cinematic cards */}
      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <p className="section-label">Featured Songs</p>
          <Link href="/library" className="text-xs transition-colors duration-150" style={{ color: 'var(--color-primary-light)' }}>
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displaySongs.map(song => (
            <CinematicCard key={song.id} song={song} />
          ))}
        </div>
      </div>

      {/* Weekly XP */}
      <div
        className="mx-5 mt-5 rounded-2xl p-4"
        style={{
          background: 'var(--color-surface-card)',
          border: '1px solid var(--color-surface-border)',
        }}
      >
        <p className="section-label mb-2">This Week</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-black stat-num text-gradient-xp">
            ⭐ {user.weeklyXP}
          </span>
          <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>XP earned</span>
        </div>
      </div>
    </PageTransition>
  )
}
