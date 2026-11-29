import { beforeEach, describe, expect, it } from 'vitest'
import { CITIES } from '@/lib/cities'
import { loadSelectedCity, saveSelectedCity, clearSelectedCity } from '@/lib/city/storage'

function createMemoryStorage(): Storage {
  const store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.get(key) ?? null
    },
    key(index: number) {
      return [...store.keys()][index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(key, value)
    },
  }
}

describe('selected city storage', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
    })
    Object.defineProperty(globalThis, 'window', {
      value: globalThis,
      configurable: true,
    })
  })

  it('round-trips a city through localStorage', () => {

    const bengaluru = CITIES.find((city) => city.name === 'Bengaluru')
    expect(bengaluru).toBeDefined()
    saveSelectedCity(bengaluru!)
    expect(loadSelectedCity().name).toBe('Bengaluru')

    clearSelectedCity()
    expect(loadSelectedCity().name).toBe('New Delhi')
  })
})