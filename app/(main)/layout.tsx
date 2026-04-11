'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useStore } from '@/lib/store'
import Navbar from '@/components/layout/Navbar'
import BottomNav from '@/components/layout/BottomNav'
import LevelUpBanner from '@/components/ui/LevelUpBanner'

// ============================================================
// Main Layout
// Wraps all authenticated pages.
// Hydrates the Zustand store from localStorage on first mount.
// Play page hides nav (full-screen game mode).
// ============================================================

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const hydrate        = useStore(s => s.hydrate)
  const levelUpPending = useStore(s => s.levelUpPending)
  const clearLevelUp   = useStore(s => s.clearLevelUp)
  const pathname       = usePathname()

  const isPlayPage = pathname?.endsWith('/play') ?? false

  useEffect(() => {
    hydrate()
  }, [hydrate])

  if (isPlayPage) {
    return (
      <div className="h-screen overflow-hidden">
        {children}
        <LevelUpBanner
          level={levelUpPending ?? 0}
          visible={levelUpPending !== null}
          onDone={clearLevelUp}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
      <BottomNav />
      <LevelUpBanner
        level={levelUpPending ?? 0}
        visible={levelUpPending !== null}
        onDone={clearLevelUp}
      />
    </div>
  )
}
