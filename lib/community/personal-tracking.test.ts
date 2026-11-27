import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  clearPersonalSustainabilityLog,
  recordPersonalSustainabilityAction,
} from '@/lib/community/personal-tracking'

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

describe('recordPersonalSustainabilityAction', () => {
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

  afterEach(() => {
    clearPersonalSustainabilityLog()
  })

  it('prevents duplicate submissions for the same challenge on the same day', () => {
    const first = recordPersonalSustainabilityAction('combine-errands')
    const second = recordPersonalSustainabilityAction('combine-errands')
    expect(first.accepted).toBe(true)
    expect(first.duplicate).toBe(false)
    expect(second.accepted).toBe(false)
    expect(second.duplicate).toBe(true)
  })
})
