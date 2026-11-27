import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { MarketingFooter, MarketingHeader } from '@/components/marketing/site-chrome'

type ContentSection = {
  title: string
  paragraphs: string[]
}

type MarketingContentPageProps = {
  eyebrow: string
  title: string
  lead: string
  sections: ContentSection[]
}

export function MarketingContentPage({ eyebrow, title, lead, sections }: MarketingContentPageProps) {
  return (
    <div className="marketing-shell">
      <MarketingHeader variant="minimal" />
      <main id="main" tabIndex={-1} className="marketing-doc">
        <header className="marketing-doc-header">
          <p className="marketing-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="marketing-doc-lead">{lead}</p>
        </header>
        {sections.map((section) => (
          <section key={section.title} className="marketing-doc-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.title}-${index}`}>{paragraph}</p>
            ))}
          </section>
        ))}
        <div className="marketing-doc-cta">
          <Link href="/dashboard" className="marketing-button marketing-button-primary">
            Open dashboard
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  )
}