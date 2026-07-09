'use client'

import { useState } from 'react'
import { BottomNav, type TabId } from '@/components/beautify/bottom-nav'
import { ProfileProvider } from '@/components/beautify/profile-context'
import { HomeQuiz } from '@/components/beautify/home-quiz'
import { ScanTab } from '@/components/beautify/scan-tab'
import { ProductLookup } from '@/components/beautify/product-lookup'
import { AiAssistant } from '@/components/beautify/ai-assistant'

export default function Page() {
  const [tab, setTab] = useState<TabId>('home')

  return (
    <ProfileProvider>
      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
        <main className="flex-1 px-5 pb-32 pt-8">
          {tab === 'home' && <HomeQuiz />}
          {tab === 'scan' && <ScanTab />}
          {tab === 'lookup' && <ProductLookup />}
          {tab === 'assistant' && <AiAssistant />}
        </main>
        <BottomNav active={tab} onChange={setTab} />
      </div>
    </ProfileProvider>
  )
}
