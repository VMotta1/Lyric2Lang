'use client'

import type { Language, LanguagePair } from '@/types'

// ============================================================
// LanguageSelector
// Full-screen modal showing all available language pairs.
// Used from Profile page to switch the active learning pair.
// ============================================================

const LANGUAGES: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', label: 'French',  flag: '🇫🇷' },
]

interface Props {
  current: LanguagePair
  nativeLanguage: Language
  onSelect: (pair: LanguagePair) => void
  onClose: () => void
}

export default function LanguageSelector({ current, nativeLanguage, onSelect, onClose }: Props) {
  // Build all valid pairs: native → each other language
  const pairs: LanguagePair[] = LANGUAGES
    .filter(l => l.code !== nativeLanguage)
    .map(l => ({ from: nativeLanguage, to: l.code }))

  function isActive(pair: LanguagePair) {
    return pair.from === current.from && pair.to === current.to
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="rounded-t-3xl p-6 flex flex-col gap-4"
        style={{ background: 'var(--color-surface-card)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
            Switch Language
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: 'var(--color-surface)', color: 'var(--color-text-muted)' }}
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {pairs.map(pair => {
            const fromLang = LANGUAGES.find(l => l.code === pair.from)!
            const toLang   = LANGUAGES.find(l => l.code === pair.to)!
            const active   = isActive(pair)

            return (
              <button
                key={`${pair.from}-${pair.to}`}
                onClick={() => onSelect(pair)}
                className="flex items-center gap-4 rounded-2xl px-4 py-4 transition-opacity active:opacity-70"
                style={{
                  background: active ? 'var(--color-primary)' : 'var(--color-surface)',
                  border: active ? 'none' : '1px solid var(--color-surface-border)',
                }}
              >
                <span className="text-2xl">{fromLang.flag}</span>
                <span style={{ color: active ? '#fff' : 'var(--color-text-muted)' }}>→</span>
                <span className="text-2xl">{toLang.flag}</span>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold" style={{ color: active ? '#fff' : 'var(--color-text-primary)' }}>
                    {fromLang.label} → {toLang.label}
                  </p>
                </div>
                {active && <span className="text-white">✓</span>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
