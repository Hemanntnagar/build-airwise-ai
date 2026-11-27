import { MarketingContentPage } from '@/components/marketing/content-page'

export const metadata = {
  title: 'About — AirWise AI',
  description:
    'Why AirWise AI exists, how we turn open air-quality data into calm daily guidance, and what we do not do.',
}

export default function AboutPage() {
  return (
    <MarketingContentPage
      eyebrow="About"
      title="Air quality guidance without the noise"
      lead="AirWise AI is a practical workspace for households that want to understand local air, adjust daily routines, and explore lower-emission choices — without sensational headlines."
      sections={[
        {
          title: 'Our approach',
          paragraphs: [
            'We pair live adapters (Open-Meteo and related services) with rule-based and profile-aware guidance. The dashboard is organized as focused views — overview, plan, indoor air, commute, family, community, and assistant — so you decide one thing at a time.',
            'When live data is unavailable, the product can fall back to demo readings so the experience stays testable and transparent. We label demo mode clearly whenever it is active.',
          ],
        },
        {
          title: 'Who it is for',
          paragraphs: [
            'People in cities with variable air quality, families balancing outdoor time for children or sensitive adults, and anyone curious about how commute choices affect emissions.',
            'You can use AirWise as a guest with a local profile or sign in when Firebase is configured, so preferences can sync across devices.',
          ],
        },
        {
          title: 'What we are not',
          paragraphs: [
            'AirWise AI is not a medical device and does not replace professional health advice. It does not measure indoor air directly; indoor tips are advisory and based on outdoor context plus your profile.',
            'Assistant answers are grounded in your selected city and reading where possible, but should be verified for high-stakes decisions.',
          ],
        },
      ]}
    />
  )
}