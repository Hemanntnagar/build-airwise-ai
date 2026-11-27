'use client'

import { useState, type FormEvent } from 'react'
import { Bot, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEMO_SUGGESTED_PROMPTS } from '@/data/demo-air-quality'
import { sanitizeAssistantDisplayText } from '@/lib/assistant/output'
import { createAssistantFallback } from '@/lib/assistant-fallback'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading, AssistantLanguage, City } from '@/lib/types'

type AssistantPanelProps = {
  city: City
  reading: AirReading
  language: AssistantLanguage
  statusLabel: string
  profile?: Pick<LifestyleProfile, 'sensitivity' | 'householdFocus' | 'hasIndoorPurifier'>
}

type ChatMessage = {
  role: 'user' | 'assistant'
  text: string
}

export function AssistantPanel({
  city,
  reading,
  language,
  statusLabel,
  profile,
}: AssistantPanelProps) {
  const [chat, setChat] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatBusy, setChatBusy] = useState(false)

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = chat.trim()
    if (!prompt || chatBusy) return
    setMessages((previous) => [
      ...previous,
      { role: 'user', text: sanitizeAssistantDisplayText(prompt) },
    ])
    setChat('')
    setChatBusy(true)
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          aqi: reading.aqi,
          city: city.name,
          region: city.region,
          pm25: reading.pm25,
          pm10: reading.pm10,
          temperature: reading.temperature,
          humidity: reading.humidity,
          windSpeed: reading.windSpeed,
          isDemo: reading.isDemo,
          language,
          sensitivity: profile?.sensitivity,
          hasIndoorPurifier: profile?.hasIndoorPurifier,
          householdFocus: profile?.householdFocus,
        }),
      })
      if (!response.ok) throw new Error('AI unavailable')
      const result = (await response.json()) as { answer?: string }
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: sanitizeAssistantDisplayText(
            result.answer ??
              'I could not prepare an answer right now. Check your local air-quality advisories.',
          ),
        },
      ])
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: sanitizeAssistantDisplayText(
            createAssistantFallback({
              language,
              city: city.name,
              aqi: reading.aqi,
              statusLabel,
            }),
          ),
        },
      ])
    } finally {
      setChatBusy(false)
    }
  }

  return (
    <section className="assistant-panel" id="assistant">
      <div className="assistant-heading">
        <span className="assistant-icon">
          <Bot size={21} />
        </span>
        <div>
          <p className="eyebrow">ASK AIRWISE</p>
          <h2>A little context goes a long way.</h2>
          <p>
            Ask about today&apos;s conditions in {city.name}. Answers use current readings and
            validated safety rules in{' '}
            {language === 'hi' ? 'Hindi' : language === 'hinglish' ? 'Hinglish' : 'English'}.
          </p>
        </div>
        <span className="assistant-powered">
          <span /> Gemini powered
        </span>
      </div>
      <div className="chat-transcript" aria-live="polite">
        {messages.length === 0 ? (
          <div className="suggested-prompts">
            {DEMO_SUGGESTED_PROMPTS.map((item) => (
              <button key={item.prompt} type="button" onClick={() => setChat(item.prompt)}>
                {item.label}
              </button>
            ))}
          </div>
        ) : (
          messages.map((message, index) => (
            <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}>
              <span>{message.role === 'assistant' ? 'AirWise' : 'You'}</span>
              <p>{message.text}</p>
            </div>
          ))
        )}
        {chatBusy ? (
          <p className="chat-loading" role="status">
            AirWise is thinking…
          </p>
        ) : null}
      </div>
      <form className="chat-form" onSubmit={sendMessage}>
        <label className="sr-only" htmlFor="assistant-message">
          Ask AirWise a question
        </label>
        <input
          id="assistant-message"
          value={chat}
          onChange={(event) => setChat(event.target.value)}
          placeholder="Ask about your air today…"
          maxLength={500}
        />
        <Button type="submit" disabled={chatBusy || !chat.trim()} aria-label="Send question">
          <Send data-icon="inline-start" /> Ask AirWise
        </Button>
      </form>
      <p className="assistant-disclaimer">
        General information only. Not a substitute for local public-health or medical guidance.
      </p>
    </section>
  )
}