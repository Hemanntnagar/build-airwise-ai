import { Suspense } from 'react'
import { AirWiseDashboard } from '@/components/dashboard/airwise-dashboard'

export const metadata = {
  title: 'Dashboard — AirWise AI',
  description: 'Live air quality, daily guidance, and tools to breathe smarter in your city.',
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="app-shell editorial-shell main-content" aria-busy="true" />}>
      <AirWiseDashboard />
    </Suspense>
  )
}