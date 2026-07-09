'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export type SkinProfile = {
  age: string
  skinType: string
  climate: string
  allergies: string[]
  budget: string
}

type ProfileContextValue = {
  profile: SkinProfile | null
  setProfile: (profile: SkinProfile) => void
  clearProfile: () => void
  hydrated: boolean
}

const STORAGE_KEY = 'beautify-skin-profile'

const ProfileContext = createContext<ProfileContextValue | null>(null)

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<SkinProfile | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setProfileState(JSON.parse(raw))
    } catch {
      // ignore malformed storage
    }
    setHydrated(true)
  }, [])

  const setProfile = (next: SkinProfile) => {
    setProfileState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota errors
    }
  }

  const clearProfile = () => {
    setProfileState(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <ProfileContext.Provider value={{ profile, setProfile, clearProfile, hydrated }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile must be used within a ProfileProvider')
  return ctx
}
