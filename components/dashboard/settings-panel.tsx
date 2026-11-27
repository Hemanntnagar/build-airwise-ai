'use client'

import { RefreshCw } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { useTheme } from '@/hooks/use-theme'
import { useSession } from '@/providers/session-provider'

type SettingsPanelProps = {
  onReset: () => void
}

export function SettingsPanel({ onReset }: SettingsPanelProps) {
  const { setTheme } = useTheme()
  const { mode, firebaseEnabled, profile } = useSession()

  return (
    <Panel
      id="settings"
      className="settings-panel"
      eyebrow="PREFERENCES & PRIVACY"
      title={mode === 'authenticated' ? 'Account settings' : 'Guest session settings'}
      subtitle={
        mode === 'authenticated'
          ? 'Your lifestyle profile syncs to Firebase when configured. City and assistant language still apply to this visit.'
          : 'Guest mode keeps your lifestyle profile in this browser. Sign in optionally to sync when Firebase is configured.'
      }
      action={
        <span className="quiet-tag">
          {mode === 'authenticated' ? 'Firebase sync enabled' : 'Local profile only'}
        </span>
      }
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
          <b>AI daily plan</b>
          <p>
            Gemini generates structured routines from live environmental context and your profile.
            Output is validated, safety-filtered, and rate limited. If AI is unavailable, AirWise
            falls back to deterministic rule-based tips.
          </p>
        </div>
        <div>
          <b>Accounts & sync</b>
          <p>
            {firebaseEnabled
              ? 'Firebase authentication is available. Sign in to store your lifestyle profile in Firestore.'
              : 'Firebase is not configured in this environment, so profiles stay on-device in guest mode.'}
            {' '}
            Sensitivity: {profile.sensitivity}; commute: {profile.commuteMode}.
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