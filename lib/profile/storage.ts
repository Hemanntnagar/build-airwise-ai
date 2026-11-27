import {
  createDefaultLifestyleProfile,
  lifestyleProfileSchema,
  type LifestyleProfile,
} from '@/lib/profile/schemas'

const STORAGE_KEY = 'airwise:lifestyle-profile'

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function loadGuestProfile(): LifestyleProfile {
  if (!canUseStorage()) return createDefaultLifestyleProfile()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultLifestyleProfile()
    return lifestyleProfileSchema.parse(JSON.parse(raw))
  } catch {
    return createDefaultLifestyleProfile()
  }
}

export function saveGuestProfile(profile: LifestyleProfile): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

export function clearGuestProfile(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(STORAGE_KEY)
}
