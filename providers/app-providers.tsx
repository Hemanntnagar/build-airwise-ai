'use client'

import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard'
import { SessionProvider } from '@/providers/session-provider'
import { ThemeProvider } from '@/providers/theme-provider'

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SessionProvider>
        {children}
        <OnboardingWizard />
      </SessionProvider>
    </ThemeProvider>
  )
}
