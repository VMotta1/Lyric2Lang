'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'
import type { User } from '@/types'

// ============================================================
// Login Page
// Two paths: enter username (new/returning) or load demo account.
// Sets a cookie so middleware allows through, then redirects to /.
// ============================================================

function setSessionCookie() {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `lyric2lang-user=1; path=/; SameSite=Lax${secure}`
}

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

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const name = username.trim()
    if (!name) { setError('Enter a username.'); return }
    if (name.length < 2) { setError('At least 2 characters.'); return }

    // Create a minimal user and persist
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
    <main className="flex min-h-screen flex-col items-center justify-center px-6 gap-8">
      {/* Logo */}
      <div className="text-center">
        <div className="text-5xl mb-3">🎵</div>
        <h1 className="text-4xl font-black mb-1 text-gradient-primary tracking-tight">
          LyricLang
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Learn languages through music
        </p>
      </div>

      {/* Demo CTA — primary action */}
      <button
        onClick={handleDemo}
        className="w-full max-w-xs rounded-2xl py-4 text-base font-bold transition-opacity active:opacity-75"
        style={{
          background: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
          color: '#fff',
          boxShadow: '0 4px 24px rgba(124,58,237,0.35)',
        }}
      >
        Try Demo Account
      </button>

      <div className="flex items-center gap-3 w-full max-w-xs">
        <hr className="flex-1" style={{ borderColor: 'var(--color-surface-border)' }} />
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>or</span>
        <hr className="flex-1" style={{ borderColor: 'var(--color-surface-border)' }} />
      </div>

      {/* Username login */}
      <form onSubmit={handleLogin} className="w-full max-w-xs flex flex-col gap-3">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => { setUsername(e.target.value); setError('') }}
          className="w-full rounded-xl px-4 py-3 text-base outline-none"
          style={{
            background: 'var(--color-surface-card)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-surface-border)',
          }}
          autoComplete="username"
          autoCapitalize="none"
        />
        {error && (
          <p className="text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>
        )}
        <button
          type="submit"
          className="w-full rounded-2xl py-4 text-base font-semibold transition-opacity active:opacity-75"
          style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-primary)', border: '1px solid var(--color-surface-border)' }}
        >
          Continue
        </button>
      </form>

      <p className="text-xs text-center" style={{ color: 'var(--color-text-muted)' }}>
        No account? Just pick a username and go.
      </p>
    </main>
  )
}
