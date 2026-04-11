'use client'

// ============================================================
// StreakBadge
// Fire icon + day count. Used in Navbar and Dashboard.
// ============================================================

interface Props {
  streak: number
  size?: 'sm' | 'md'
}

export default function StreakBadge({ streak, size = 'sm' }: Props) {
  if (streak === 0) return null

  return (
    <div className="flex items-center gap-0.5">
      <span className={size === 'sm' ? 'text-base' : 'text-2xl'}>🔥</span>
      <span
        className={`font-bold ${size === 'sm' ? 'text-sm' : 'text-xl'}`}
        style={{ color: 'var(--color-xp)' }}
      >
        {streak}
      </span>
    </div>
  )
}
