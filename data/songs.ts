import type { Song } from '@/types'

// ============================================================
// Song Library
// 6 demoable songs + 6 locked library songs.
// Translations are placeholder strings — real translations
// are fetched from lrclib.net and augmented by Claude at runtime.
// ============================================================

export const DEMO_SONGS: Song[] = [
  // ── Spanish ──────────────────────────────────────────────
  {
    id: 'bad-bunny-nuevayol',
    title: 'Nuevayol',
    artist: 'Bad Bunny',
    language: 'es',
    youtubeId: 'WdSGEvDGZAo',
    lrcTitle: 'Nuevayol',
    lrcArtist: 'Bad Bunny',
    difficulty: 'intermediate',
    thumbnailUrl: 'https://img.youtube.com/vi/WdSGEvDGZAo/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [], // populated at runtime from lrclib + fallback
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'ciudad',    target: 'city',       partOfSpeech: 'noun' },
      { source: 'sueño',     target: 'dream',      partOfSpeech: 'noun' },
      { source: 'calles',    target: 'streets',    partOfSpeech: 'noun' },
      { source: 'vivir',     target: 'to live',    partOfSpeech: 'verb' },
      { source: 'gente',     target: 'people',     partOfSpeech: 'noun' },
      { source: 'lejos',     target: 'far away',   partOfSpeech: 'adjective' },
    ],
    totalXP: 300,
    fallbackTimestamps: [
      14, 18, 22, 26, 30, 34, 38, 42, 46, 50,
      54, 58, 62, 66, 70, 74, 78, 82, 86, 90,
    ],
  },
  {
    id: 'shakira-hips-dont-lie',
    title: "Hips Don't Lie",
    artist: 'Shakira',
    language: 'es',
    youtubeId: 'fNRXD393cfs',
    lrcTitle: "Hips Don't Lie",
    lrcArtist: 'Shakira',
    difficulty: 'beginner',
    thumbnailUrl: 'https://img.youtube.com/vi/fNRXD393cfs/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [],
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'bailar',    target: 'to dance',   partOfSpeech: 'verb' },
      { source: 'sentir',    target: 'to feel',    partOfSpeech: 'verb' },
      { source: 'música',    target: 'music',      partOfSpeech: 'noun' },
      { source: 'cuerpo',    target: 'body',       partOfSpeech: 'noun' },
      { source: 'noche',     target: 'night',      partOfSpeech: 'noun' },
      { source: 'bonita',    target: 'beautiful',  partOfSpeech: 'adjective' },
    ],
    totalXP: 250,
    fallbackTimestamps: [
      16, 20, 24, 28, 32, 36, 40, 44, 48, 52,
      56, 60, 64, 68, 72, 76, 80, 84, 88, 92,
    ],
  },

  // ── French ───────────────────────────────────────────────
  {
    id: 'stromae-alors-on-danse',
    title: 'Alors on Danse',
    artist: 'Stromae',
    language: 'fr',
    youtubeId: 'EthK3XH_FEU',
    lrcTitle: 'Alors on Danse',
    lrcArtist: 'Stromae',
    difficulty: 'intermediate',
    thumbnailUrl: 'https://img.youtube.com/vi/EthK3XH_FEU/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [],
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'danser',    target: 'to dance',   partOfSpeech: 'verb' },
      { source: 'oublier',   target: 'to forget',  partOfSpeech: 'verb' },
      { source: 'problème',  target: 'problem',    partOfSpeech: 'noun' },
      { source: 'triste',    target: 'sad',        partOfSpeech: 'adjective' },
      { source: 'seul',      target: 'alone',      partOfSpeech: 'adjective' },
      { source: 'vie',       target: 'life',       partOfSpeech: 'noun' },
    ],
    totalXP: 320,
    fallbackTimestamps: [
      20, 25, 30, 35, 40, 45, 50, 55, 60, 65,
      70, 75, 80, 85, 90, 95, 100, 105, 110, 115,
    ],
  },
  {
    id: 'angele-tout-oublier',
    title: 'Tout Oublier',
    artist: 'Angèle',
    language: 'fr',
    youtubeId: 'I_oIOkQCNAw',
    lrcTitle: 'Tout Oublier',
    lrcArtist: 'Angele',
    difficulty: 'beginner',
    thumbnailUrl: 'https://img.youtube.com/vi/I_oIOkQCNAw/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [],
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'oublier',   target: 'to forget',  partOfSpeech: 'verb' },
      { source: 'ensemble',  target: 'together',   partOfSpeech: 'adjective' },
      { source: 'amour',     target: 'love',       partOfSpeech: 'noun' },
      { source: 'partir',    target: 'to leave',   partOfSpeech: 'verb' },
      { source: 'monde',     target: 'world',      partOfSpeech: 'noun' },
      { source: 'vrai',      target: 'true/real',  partOfSpeech: 'adjective' },
    ],
    totalXP: 260,
    fallbackTimestamps: [
      15, 19, 23, 27, 31, 35, 39, 43, 47, 51,
      55, 59, 63, 67, 71, 75, 79, 83, 87, 91,
    ],
  },

  // ── English ──────────────────────────────────────────────
  {
    id: 'katy-perry-roar',
    title: 'Roar',
    artist: 'Katy Perry',
    language: 'en',
    youtubeId: 'mwL1cohnHNE',
    lrcTitle: 'Roar',
    lrcArtist: 'Katy Perry',
    difficulty: 'beginner',
    thumbnailUrl: 'https://img.youtube.com/vi/mwL1cohnHNE/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [],
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'champion',  target: 'campeón',    partOfSpeech: 'noun' },
      { source: 'brave',     target: 'valiente',   partOfSpeech: 'adjective' },
      { source: 'fight',     target: 'luchar',     partOfSpeech: 'verb' },
      { source: 'thunder',   target: 'trueno',     partOfSpeech: 'noun' },
      { source: 'roar',      target: 'rugir',      partOfSpeech: 'verb' },
      { source: 'stronger',  target: 'más fuerte', partOfSpeech: 'adjective' },
    ],
    totalXP: 240,
    fallbackTimestamps: [
      18, 22, 26, 30, 34, 38, 42, 46, 50, 54,
      58, 62, 66, 70, 74, 78, 82, 86, 90, 94,
    ],
  },
  {
    id: 'katy-perry-firework',
    title: 'Firework',
    artist: 'Katy Perry',
    language: 'en',
    youtubeId: 'KSbwHzlcgs8',
    lrcTitle: 'Firework',
    lrcArtist: 'Katy Perry',
    difficulty: 'beginner',
    thumbnailUrl: 'https://img.youtube.com/vi/KSbwHzlcgs8/hqdefault.jpg',
    demoable: true,
    translations: {
      en: [],
      es: [],
      fr: [],
    },
    vocabularyPreview: [
      { source: 'unique',    target: 'único',      partOfSpeech: 'adjective' },
      { source: 'shine',     target: 'brillar',    partOfSpeech: 'verb' },
      { source: 'burst',     target: 'estallar',   partOfSpeech: 'verb' },
      { source: 'moon',      target: 'luna',       partOfSpeech: 'noun' },
      { source: 'colors',    target: 'colores',    partOfSpeech: 'noun' },
      { source: 'hope',      target: 'esperanza',  partOfSpeech: 'noun' },
    ],
    totalXP: 260,
    fallbackTimestamps: [
      17, 21, 25, 29, 33, 37, 41, 45, 49, 53,
      57, 61, 65, 69, 73, 77, 81, 85, 89, 93,
    ],
  },
]

// ── Locked Library Songs (display only) ──────────────────────

export const LOCKED_SONGS: Omit<Song, 'translations' | 'vocabularyPreview' | 'fallbackTimestamps'>[] = [
  { id: 'j-balvin-con-calma',       title: 'Con Calma',       artist: 'J Balvin',          language: 'es', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'beginner',     thumbnailUrl: '', demoable: false, totalXP: 0 },
  { id: 'enrique-bailando',         title: 'Bailando',        artist: 'Enrique Iglesias',  language: 'es', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'intermediate', thumbnailUrl: '', demoable: false, totalXP: 0 },
  { id: 'aya-nakamura-djadja',      title: 'Djadja',          artist: 'Aya Nakamura',      language: 'fr', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'intermediate', thumbnailUrl: '', demoable: false, totalXP: 0 },
  { id: 'indila-derniere-danse',    title: 'Dernière Danse',  artist: 'Indila',            language: 'fr', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'beginner',     thumbnailUrl: '', demoable: false, totalXP: 0 },
  { id: 'ed-sheeran-shape-of-you', title: 'Shape of You',   artist: 'Ed Sheeran',        language: 'en', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'beginner',     thumbnailUrl: '', demoable: false, totalXP: 0 },
  { id: 'adele-hello',              title: 'Hello',           artist: 'Adele',             language: 'en', youtubeId: '',           lrcTitle: '', lrcArtist: '', difficulty: 'intermediate', thumbnailUrl: '', demoable: false, totalXP: 0 },
]

export const ALL_SONGS: Song[] = DEMO_SONGS
