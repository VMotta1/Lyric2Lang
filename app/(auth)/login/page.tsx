'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import type { User } from '@/types'

// ============================================================
// Login Page — Reform transformation
// Full-bleed dark bg, frosted glass card, language flag arc,
// pulsing logo, gradient CTA, ghost demo button.
// ============================================================

function setSessionCookie() {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `lyric2lang-user=1; path=/; SameSite=Lax${secure}`
}

const FLAG_ARC = [
  { flag: '🇪🇸', style: { top: '12%',  left: '8%',  rotate: '-15deg', fontSize: '2rem' } },
  { flag: '🇫🇷', style: { top: '20%',  right: '10%', rotate: '12deg', fontSize: '1.8rem' } },
  { flag: '🇬🇧', style: { top: '55%',  left: '5%',  rotate: '-8deg',  fontSize: '1.6rem' } },
  { flag: '🇩🇪', style: { top: '65%',  right: '7%', rotate: '18deg',  fontSize: '2rem' } },
  { flag: '🇯🇵', style: { top: '80%',  left: '12%', rotate: '-20deg', fontSize: '1.7rem' } },
  { flag: '🇵🇹', style: { top: '35%',  right: '5%', rotate: '-10deg', fontSize: '1.9rem' } },
  { flag: '🇮🇹', style: { top: '42%',  left: '3%',  rotate: '22deg',  fontSize: '1.5rem' } },
  { flag: '🇧🇷', style: { bottom: '15%', right: '10%', rotate: '-5deg', fontSize: '1.8rem' } },
]

export default function LoginPage() {
  const router = useRouter()
  const { loadDemoUser, setUser } = useStore()
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')

  function handleDemo() {
    loadDemoUser()
    setSessionCookie()
    router.push('/')
  }

  function handleLogin(e: { preventDefault(): void }) {
    e.preventDefault()
    const name = username.trim()
    if (!name) { setError('Enter a username.'); return }
    if (name.length < 2) { setError('At least 2 characters.'); return }

    const user: User = {
      id: `user-${Date.now()}`,
      username: name,
      nativeLanguage: 'en',
      learningLanguages: ['es'],
      activePair: { from: 'en', to: 'es' },
      xp: 0,
      level: 1,
      weeklyXP: 0,
      streak: 0,
      lastPracticed: new Date().toISOString(),
      hearts: 5,
      completedSongs: [],
      progress: {},
    }
    setUser(user)
    setSessionCookie()
    router.push('/')
  }

  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center px-6 overflow-hidden"
      style={{ background: '#0F0C29' }}
    >
      {/* Decorative flag arc — purely decorative */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        {FLAG_ARC.map(({ flag, style }, i) => (
          <span
            key={i}
            className="absolute select-none"
            style={{ ...style, opacity: 0.22, transform: `rotate(${style.rotate})` }}
          >
            {flag}
          </span>
        ))}
      </div>

      {/* Radial glow behind card */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(124,58,237,0.18) 0%, transparent 70%)',
        }}
        aria-hidden
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="glass-card relative z-10 w-full max-w-sm rounded-2xl px-8 py-10 flex flex-col gap-6"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <span className="logo-pulse text-5xl leading-none select-none">🎵</span>
          <h1 className="text-3xl font-black tracking-tight text-gradient-primary">
            LyricLang
          </h1>
          <p className="text-sm text-center" style={{ color: 'var(--color-text-muted)' }}>
            Learn languages through the music you already love.
          </p>
        </div>

        {/* Demo CTA — primary action */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleDemo}
          className="w-full rounded-xl py-4 text-base font-bold"
          style={{
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            color: '#fff',
            boxShadow: '0 4px 20px rgba(124,58,237,0.45)',
          }}
        >
          Try Demo Account
        </motion.button>

        <div className="flex items-center gap-3">
          <hr className="flex-1" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>or</span>
          <hr className="flex-1" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        </div>

        {/* Username form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError('') }}
            className="w-full rounded-xl px-4 py-3 text-base outline-none transition-colors duration-150"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--color-text-primary)',
              border: '1px solid rgba(255,255,255,0.10)',
            }}
            autoComplete="username"
            autoCapitalize="none"
          />
          {error && (
            <p className="text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>
          )}
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full rounded-xl py-4 text-base font-semibold transition-all duration-150"
            style={{
              background: 'transparent',
              color: 'var(--color-text-secondary)',
              border: '1px solid rgba(255,255,255,0.18)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            Continue
          </motion.button>
        </form>

        <p className="text-xs text-center" style={{ color: 'var(--color-text-muted)' }}>
          No account? Just pick a username and go.
        </p>
      </motion.div>
    </main>
  )
}
