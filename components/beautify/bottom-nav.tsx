'use client'

import { cn } from '@/lib/utils'
import { Home, ScanFace, Search, Sparkles } from 'lucide-react'

export type TabId = 'home' | 'scan' | 'lookup' | 'assistant'

const tabs: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'scan', label: 'Scan', icon: ScanFace },
  { id: 'lookup', label: 'Lookup', icon: Search },
  { id: 'assistant', label: 'Assistant', icon: Sparkles },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId
  onChange: (tab: TabId) => void
}) {
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"
    >
      <div className="flex items-center justify-between gap-1 rounded-[2rem] border border-border/70 bg-card/90 p-2 shadow-[0_8px_30px_rgb(0,0,0,0.08)] backdrop-blur-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-1 rounded-3xl px-2 py-2.5 text-xs font-semibold transition-all duration-300',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="size-5" strokeWidth={2.2} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
