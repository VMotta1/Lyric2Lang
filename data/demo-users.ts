import type { User, LeaderboardEntry } from '@/types'

// ============================================================
// Demo Account
// Pre-seeded user for the hackathon demo flow.
// NOTE: level is manually set to 5 for display purposes.
// The XP→level math places 2440 XP at level 7, but the spec
// wants the demo to show "Level 5" — this is a display override.
// ============================================================
export const DEMO_USER: User = {
  id: 'demo-001',
  username: 'DemoLearner',
  nativeLanguage: 'en',
  learningLanguages: ['es', 'fr'],
  activePair: { from: 'en', to: 'es' },
  xp: 2440,
  level: 5, // display override — see note above
  weeklyXP: 680,
  streak: 7,
  lastPracticed: new Date().toISOString(),
  hearts: 5,
  completedSongs: ['bad-bunny-nuevayol'],
  progress: {
    'bad-bunny-nuevayol': {
      songId: 'bad-bunny-nuevayol',
      completed: true,
      highScore: 1200,
      accuracy: 0.87,
      lastPlayed: new Date().toISOString(),
      vocabularyMastered: [],
    },
  },
}

// ============================================================
// Seeded Leaderboard Users
// 15 fake users with realistic XP spread across languages.
// Real user is inserted dynamically on each render.
// ============================================================
export const SEEDED_LEADERBOARD: LeaderboardEntry[] = [
  { userId: 'seed-01', username: 'MelodyMaster',   nativeLanguage: 'en', xp: 8400, weeklyXP: 1200, level: 10, isDemo: true, isCurrentUser: false },
  { userId: 'seed-02', username: 'RhythmRider',    nativeLanguage: 'es', xp: 7850, weeklyXP: 980,  level: 10, isDemo: true, isCurrentUser: false },
  { userId: 'seed-03', username: 'LyricLearner',   nativeLanguage: 'fr', xp: 6920, weeklyXP: 870,  level: 9,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-04', username: 'SongBird99',     nativeLanguage: 'en', xp: 5800, weeklyXP: 760,  level: 9,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-05', username: 'VibratoVince',   nativeLanguage: 'es', xp: 4950, weeklyXP: 640,  level: 8,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-06', username: 'HarmonyHunter',  nativeLanguage: 'fr', xp: 4100, weeklyXP: 590,  level: 8,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-07', username: 'BeatBoxBella',   nativeLanguage: 'en', xp: 3600, weeklyXP: 510,  level: 8,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-08', username: 'ChordCrusher',   nativeLanguage: 'es', xp: 3200, weeklyXP: 440,  level: 7,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-09', username: 'TempoTraveler',  nativeLanguage: 'fr', xp: 2800, weeklyXP: 390,  level: 7,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-10', username: 'NoteNinja',      nativeLanguage: 'en', xp: 2200, weeklyXP: 310,  level: 6,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-11', username: 'CrescendoCris',  nativeLanguage: 'es', xp: 1700, weeklyXP: 250,  level: 6,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-12', username: 'SopranoSam',     nativeLanguage: 'fr', xp: 1200, weeklyXP: 190,  level: 5,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-13', username: 'MelismaMax',     nativeLanguage: 'en', xp:  850, weeklyXP: 130,  level: 4,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-14', username: 'CadenzaClara',   nativeLanguage: 'es', xp:  500, weeklyXP:  80,  level: 4,  isDemo: true, isCurrentUser: false },
  { userId: 'seed-15', username: 'FermataFred',    nativeLanguage: 'fr', xp:  200, weeklyXP:  30,  level: 2,  isDemo: true, isCurrentUser: false },
]
