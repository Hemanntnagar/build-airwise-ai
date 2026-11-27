import { MarketingContentPage } from '@/components/marketing/content-page'

export const metadata = {
  title: 'Privacy — AirWise AI',
  description:
    'How AirWise AI handles profiles, location, API calls, and assistant messages in the browser and on the server.',
}

export default function PrivacyPage() {
  return (
    <MarketingContentPage
      eyebrow="Privacy"
      title="Your data, kept practical and minimal"
      lead="AirWise AI is designed to work with as little personal data as necessary. This summary explains what stays on your device, what reaches our APIs, and the choices you have."
      sections={[
        {
          title: 'Profiles and session data',
          paragraphs: [
            'Lifestyle preferences from onboarding are stored in your browser when you use guest mode. If you sign in with Firebase (when enabled for your deployment), profile fields may sync to your authenticated account.',
            'You can reset your session from Settings, which clears local tracking helpers used for community features and restores default preferences.',
          ],
        },
        {
          title: 'Location and air-quality requests',
          paragraphs: [
            'City selection and optional geolocation are used to request air-quality and weather readings from our backend routes, which call public data providers. We cache responses briefly to improve performance and reduce duplicate requests.',
            'We do not sell location data. Requests are made to serve the dashboard and assistant features you invoke.',
          ],
        },
        {
          title: 'Assistant and analytics',
          paragraphs: [
            'Messages you send to the AI assistant are processed by server routes subject to rate limits. Content may include your current city, AQI context, and profile fields needed to answer responsibly.',
            'Production deployments may use Vercel Analytics for aggregate usage metrics. No analytics block is loaded in local development by default.',
          ],
        },
        {
          title: 'Your choices',
          paragraphs: [
            'Use guest mode if you prefer keeping profiles local. Disable precise location if you only want to pick cities manually.',
            'For questions about a specific hosted deployment, contact the team operating that instance — this open-source project may be self-hosted with different policies.',
          ],
        },
      ]}
    />
  )
}