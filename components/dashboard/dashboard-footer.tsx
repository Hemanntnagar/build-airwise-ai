import { Wind } from 'lucide-react'
import { DEMO_FOOTER_LABEL } from '@/data/demo-air-quality'

export function DashboardFooter({ isDemo }: { isDemo: boolean }) {
  return (
    <footer className="dashboard-footer">
      <span>
        <Wind size={15} /> <b>airwise.ai</b> · Breathe smarter. Live healthier. Pollute less.
      </span>
      <span>
        {isDemo ? DEMO_FOOTER_LABEL : 'Open-Meteo · US AQI standard'}{' '}
        <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">
          About our data
        </a>
      </span>
    </footer>
  )
}
