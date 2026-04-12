'use client'

// ============================================================
// StreakBadge — Reform transformation
// Fire icon with CSS flicker animation (no motion library),
// amber number, shows nothing when streak is 0.
// ============================================================

interface Props {
  streak: number
  size?: 'sm' | 'md'
}

export default function StreakBadge({ streak, size = 'sm' }: Props) {
  if (streak === 0) return null

  return (
    <div className="flex items-center gap-0.5">
      <span
        className={`flicker select-none ${size === 'sm' ? 'text-base' : 'text-2xl'}`}
        aria-hidden
      >
        🔥
      </span>
      <span
        className={`font-black stat-num ${size === 'sm' ? 'text-sm' : 'text-xl'}`}
        style={{ color: '#F59E0B' }}
      >
        {streak}
      </span>
    </div>
  )
}
