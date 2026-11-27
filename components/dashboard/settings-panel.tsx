'use client'

import { RefreshCw } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { useTheme } from '@/hooks/use-theme'

type SettingsPanelProps = {
  onReset: () => void
}

export function SettingsPanel({ onReset }: SettingsPanelProps) {
  const { setTheme } = useTheme()

  return (
    <Panel
      id="settings"
      className="settings-panel"
      eyebrow="PREFERENCES & PRIVACY"
      title="Guest session settings"
      subtitle="This workspace runs without sign-in. City, language, family focus, and challenge checkmarks last for this visit. The light or dark theme is saved in this browser."
      action={<span className="quiet-tag">No account connected</span>}
    >
      <div className="settings-grid">
        <div>
          <b>Air quality data</b>
          <p>
            Live Open-Meteo air-quality and weather readings are attempted with validated adapters,
            city search, optional geolocation, and a short on-server cache. If unavailable, the
            dashboard clearly labels its illustrative sample values.
          </p>
        </div>
        <div>
          <b>Assistant</b>
          <p>
            Gemini via Vercel AI Gateway when available; concise general guidance is used if the
            service is unavailable.
          </p>
        </div>
        <div>
          <b>Accounts & sync</b>
          <p>
            Firebase sign-in and Firestore sync are not connected in this demo, so no personal
            profile or activity is uploaded.
          </p>
        </div>
      </div>
      <button
        className="text-action"
        type="button"
        onClick={() => {
          setTheme('light')
          onReset()
        }}
      >
        Reset guest session <RefreshCw size={14} />
      </button>
    </Panel>
  )
}
