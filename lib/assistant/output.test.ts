import { describe, expect, it } from 'vitest'
import { sanitizeAssistantDisplayText, sanitizeAssistantModelAnswer } from '@/lib/assistant/output'

describe('sanitizeAssistantModelAnswer', () => {
  it('removes HTML tags', () => {
    const text = sanitizeAssistantModelAnswer('<b>Hello</b>', 80)
    expect(text).toBe('Hello')
  })

  it('replaces unsafe outdoor exercise guidance when AQI is severe', () => {
    const text = sanitizeAssistantModelAnswer('Go for a run outside this afternoon.', 180)
    expect(text).toMatch(/indoor/i)
  })
})

describe('sanitizeAssistantDisplayText', () => {
  it('strips script markdown links', () => {
    expect(sanitizeAssistantDisplayText('[click](javascript:alert(1))')).toBe('click')
  })
})
