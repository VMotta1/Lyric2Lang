'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/store'
import type { User, Language } from '@/types'

// ============================================================
// Signup Page
// Full account creation: username + native language + learning language.
// ============================================================

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'es', label: 'Spanish',  flag: '🇪🇸' },
  { code: 'fr', label: 'French',   flag: '🇫🇷' },
]

function setSessionCookie() {
  document.cookie = 'lyric2lang-user=1; path=/'
}

export default function SignupPage() {
  const router = useRouter()
  const { setUser } = useStore()

  const [username, setUsername]     = useState('')
  const [nativeLang, setNativeLang] = useState<Language>('en')
  const [learnLang, setLearnLang]   = useState<Language>('es')
  const [error, setError]           = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = username.trim()
    if (!name || name.length < 2) { setError('Username must be at least 2 characters.'); return }
    if (nativeLang === learnLang) { setError('Native and learning language must be different.'); return }

    const user: User = {
      id: `user-${Date.now()}`,
      username: name,
      nativeLanguage: nativeLang,
      learningLanguages: [learnLang],
      activePair: { from: nativeLang, to: learnLang },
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
    <main className="flex min-h-screen flex-col items-center justify-center px-6 gap-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-1" style={{ color: 'var(--color-primary-light)' }}>
          LyricLang
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Create your account</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-5">
        {/* Username */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            Username
          </label>
          <input
            type="text"
            placeholder="e.g. MelodyLearner"
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError('') }}
            className="w-full rounded-xl px-4 py-3 text-base outline-none"
            style={{ background: 'var(--color-surface-card)', color: 'var(--color-text-primary)', border: '1px solid var(--color-surface-border)' }}
            autoCapitalize="none"
          />
        </div>

        {/* Native language */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            I speak
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setNativeLang(lang.code)}
                className="rounded-xl py-3 text-sm font-medium transition-opacity active:opacity-75 flex flex-col items-center gap-1"
                style={{
                  background: nativeLang === lang.code ? 'var(--color-primary)' : 'var(--color-surface-card)',
                  color: 'var(--color-text-primary)',
                  border: nativeLang === lang.code ? '2px solid var(--color-primary-light)' : '1px solid var(--color-surface-border)',
                }}
              >
                <span className="text-xl">{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Learning language */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            I want to learn
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLearnLang(lang.code)}
                className="rounded-xl py-3 text-sm font-medium transition-opacity active:opacity-75 flex flex-col items-center gap-1"
                style={{
                  background: learnLang === lang.code ? 'var(--color-accent)' : 'var(--color-surface-card)',
                  color: 'var(--color-text-primary)',
                  border: learnLang === lang.code ? '2px solid var(--color-accent-light)' : '1px solid var(--color-surface-border)',
                }}
              >
                <span className="text-xl">{lang.flag}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs" style={{ color: 'var(--color-danger)' }}>{error}</p>
        )}

        <button
          type="submit"
          className="w-full rounded-2xl py-4 text-base font-semibold transition-opacity active:opacity-75"
          style={{ background: 'var(--color-primary)', color: 'var(--color-text-primary)' }}
        >
          Start Learning
        </button>
      </form>
    </main>
  )
}
