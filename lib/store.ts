'use client'

import { create } from 'zustand'
import type { User, GameSession, LanguagePair, LeaderboardEntry } from '@/types'
import { DEMO_USER, SEEDED_LEADERBOARD } from '@/data/demo-users'
import { getLevelFromXP } from '@/lib/xp'

// ============================================================
// Zustand Global Store
// All persistent user state lives here. Reads from and writes
// to localStorage on every change.
// ============================================================

const STORAGE_KEY = 'lyric2lang-user'

// ── State Shape ───────────────────────────────────────────────

interface StoreState {
  user: User | null
  session: GameSession | null
  leaderboard: LeaderboardEntry[]
  levelUpPending: number | null  // set to new level number when level-up occurs

  // ── Actions ────────────────────────────────────────────────
  setUser: (user: User) => void
  clearUser: () => void
  loadDemoUser: () => void

  updateXP: (amount: number) => void
  loseHeart: () => void
  restoreHearts: () => void

  setActivePair: (pair: LanguagePair) => void

  setSession: (session: GameSession) => void
  resetSession: () => void
  completeSession: (xpEarned: number, accuracy: number) => void
  clearLevelUp: () => void

  // Hydrate from localStorage (called once on mount)
  hydrate: () => void
}

// ── Helpers ───────────────────────────────────────────────────

function persistUser(user: User) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

function loadUser(): User | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

// ── Store ─────────────────────────────────────────────────────

export const useStore = create<StoreState>((set, get) => ({
  user: null,
  session: null,
  leaderboard: SEEDED_LEADERBOARD,
  levelUpPending: null,

  // ── User Actions ──────────────────────────────────────────

  setUser(user) {
    persistUser(user)
    set({ user })
  },

  clearUser() {
    if (typeof window !== 'undefined') localStorage.removeItem(STORAGE_KEY)
    set({ user: null, session: null })
  },

  loadDemoUser() {
    // Reset lastPracticed to now so streak shows correctly
    const demo: User = { ...DEMO_USER, lastPracticed: new Date().toISOString(), hearts: 5 }
    persistUser(demo)
    set({ user: demo })
  },

  // ── XP / Hearts ──────────────────────────────────────────

  updateXP(amount) {
    const { user } = get()
    if (!user) return
    const newXP = user.xp + amount
    const newLevel = getLevelFromXP(newXP)
    const leveledUp = newLevel > user.level
    const updated: User = {
      ...user,
      xp: newXP,
      weeklyXP: user.weeklyXP + amount,
      level: newLevel,
    }
    persistUser(updated)
    set({ user: updated, ...(leveledUp ? { levelUpPending: newLevel } : {}) })
  },

  loseHeart() {
    const { user } = get()
    if (!user) return
    const updated: User = { ...user, hearts: Math.max(0, user.hearts - 1) }
    persistUser(updated)
    set({ user: updated })
  },

  restoreHearts() {
    const { user } = get()
    if (!user) return
    const updated: User = { ...user, hearts: 5 }
    persistUser(updated)
    set({ user: updated })
  },

  // ── Language Pair ─────────────────────────────────────────

  setActivePair(pair) {
    const { user } = get()
    if (!user) return
    const updated: User = { ...user, activePair: pair }
    persistUser(updated)
    set({ user: updated })
  },

  // ── Session ───────────────────────────────────────────────

  setSession(session) {
    set({ session })
  },

  resetSession() {
    set({ session: null })
    // Restore hearts at the start of each new session
    get().restoreHearts()
  },

  completeSession(xpEarned, accuracy) {
    const { user } = get()
    if (!user) return

    // Update streak: if lastPracticed was yesterday, increment; otherwise reset to 1
    const lastDate = new Date(user.lastPracticed)
    const today = new Date()
    const diffDays = Math.floor(
      (today.setHours(0, 0, 0, 0) - lastDate.setHours(0, 0, 0, 0)) / 86400000
    )
    const streak = diffDays === 1 ? user.streak + 1 : diffDays === 0 ? user.streak : 1

    const updated: User = {
      ...user,
      streak,
      lastPracticed: new Date().toISOString(),
    }
    persistUser(updated)
    set({ user: updated, session: null })

    // Apply XP separately so level-up detection fires
    get().updateXP(xpEarned)
    void accuracy // used by session summary UI, not stored here
  },

  clearLevelUp() {
    set({ levelUpPending: null })
  },

  // ── Hydration ─────────────────────────────────────────────

  hydrate() {
    const user = loadUser()
    if (user) set({ user })
  },
}))
