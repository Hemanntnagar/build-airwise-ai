'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import {
  createDefaultLifestyleProfile,
  mergeLifestyleProfile,
  type LifestyleProfile,
} from '@/lib/profile/schemas'
import {
  clearGuestProfile,
  loadGuestProfile,
  saveGuestProfile,
} from '@/lib/profile/storage'
import type { AuthUser, SessionMode } from '@/lib/auth/types'
import {
  getFirebaseClients,
  isFirebaseConfigured,
  loadCloudProfile,
  saveCloudProfile,
  signInWithGoogle,
  signOutUser,
} from '@/lib/auth/firebase-client'

type SessionContextValue = {
  mode: SessionMode
  user: AuthUser | null
  profile: LifestyleProfile
  firebaseEnabled: boolean
  authBusy: boolean
  onboardingOpen: boolean
  updateProfile: (patch: Partial<LifestyleProfile>) => void
  completeOnboarding: (patch?: Partial<LifestyleProfile>) => void
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  continueAsGuest: () => void
  openOnboarding: () => void
  resetSession: () => void
}

const SessionContext = createContext<SessionContextValue | null>(null)

function mapFirebaseUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const firebaseEnabled = isFirebaseConfigured()
  const [mode, setMode] = useState<SessionMode>('guest')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<LifestyleProfile>(createDefaultLifestyleProfile)
  const [authBusy, setAuthBusy] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  const persistProfile = useCallback(
    async (next: LifestyleProfile, uid: string | null) => {
      if (uid && firebaseEnabled) {
        await saveCloudProfile(uid, next)
        return
      }
      saveGuestProfile(next)
    },
    [firebaseEnabled],
  )

  const updateProfile = useCallback(
    (patch: Partial<LifestyleProfile>) => {
      setProfile((current) => {
        const next = mergeLifestyleProfile(current, patch)
        void persistProfile(next, user?.uid ?? null)
        return next
      })
    },
    [persistProfile, user?.uid],
  )

  const completeOnboarding = useCallback(
    (patch?: Partial<LifestyleProfile>) => {
      setProfile((current) => {
        const next = mergeLifestyleProfile(current, {
          ...patch,
          onboardingCompleted: true,
          displayName:
            patch?.displayName?.trim() ||
            current.displayName ||
            (user?.displayName?.split(' ')[0] ?? 'Explorer'),
        })
        void persistProfile(next, user?.uid ?? null)
        return next
      })
      setOnboardingOpen(false)
    },
    [persistProfile, user?.displayName, user?.uid],
  )

  const continueAsGuest = useCallback(() => {
    setMode('guest')
    setUser(null)
    setOnboardingOpen(true)
  }, [])

  const resetSession = useCallback(() => {
    clearGuestProfile()
    const fresh = createDefaultLifestyleProfile()
    setProfile(fresh)
    setMode('guest')
    setUser(null)
    setOnboardingOpen(true)
    saveGuestProfile(fresh)
  }, [])

  const signIn = useCallback(async () => {
    if (!firebaseEnabled) return
    setAuthBusy(true)
    try {
      await signInWithGoogle()
    } finally {
      setAuthBusy(false)
    }
  }, [firebaseEnabled])

  const signOut = useCallback(async () => {
    await signOutUser()
    setMode('guest')
    setUser(null)
    const guestProfile = loadGuestProfile()
    setProfile(guestProfile)
    if (!guestProfile.onboardingCompleted) setOnboardingOpen(true)
  }, [])

  useEffect(() => {
    const guestProfile = loadGuestProfile()
    /* Hydrate guest profile from localStorage after SSR. */
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only profile hydration
    setProfile(guestProfile)
    setOnboardingOpen(!guestProfile.onboardingCompleted)
    setHydrated(true)
  }, [])

  useEffect(() => {
    const firebase = getFirebaseClients()
    if (!firebase) return
    const unsubscribe = onAuthStateChanged(firebase.auth, async (authUser) => {
      if (!authUser) {
        setMode('guest')
        setUser(null)
        return
      }
      setMode('authenticated')
      setUser(mapFirebaseUser(authUser))
      const cloudProfile = await loadCloudProfile(authUser.uid)
      if (cloudProfile) {
        setProfile(cloudProfile)
        if (!cloudProfile.onboardingCompleted) setOnboardingOpen(true)
        return
      }
      setProfile((current) => {
        const merged = mergeLifestyleProfile(current, {
          displayName: authUser.displayName?.split(' ')[0] ?? current.displayName,
        })
        void saveCloudProfile(authUser.uid, merged)
        if (!merged.onboardingCompleted) setOnboardingOpen(true)
        return merged
      })
    })
    return unsubscribe
  }, [])

  const value = useMemo<SessionContextValue>(
    () => ({
      mode,
      user,
      profile,
      firebaseEnabled,
      authBusy,
      onboardingOpen: hydrated && onboardingOpen,
      updateProfile,
      completeOnboarding,
      signIn,
      signOut,
      continueAsGuest,
      openOnboarding: () => setOnboardingOpen(true),
      resetSession,
    }),
    [
      mode,
      user,
      profile,
      firebaseEnabled,
      authBusy,
      hydrated,
      onboardingOpen,
      updateProfile,
      completeOnboarding,
      signIn,
      signOut,
      continueAsGuest,
      resetSession,
    ],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const context = useContext(SessionContext)
  if (!context) throw new Error('useSession must be used within SessionProvider')
  return context
}