'use client'

import { scrollToSection } from '@/lib/scroll'
import { NAV_ITEMS, type NavLabel } from '@/lib/navigation'

type ChapterNavProps = {
  activeNav: string
  onNavigate: (label: string) => void
  variant?: 'horizontal' | 'vertical'
}

const CHAPTER_NUMBERS: Partial<Record<NavLabel, string>> = {
  Overview: '01',
  'My Daily Plan': '02',
  'Indoor Air': '03',
  'Green Commute': '04',
  'Family Protection': '05',
  'Impact Simulator': '06',
  Community: '07',
  'AI Assistant': '08',
  Settings: '09',
}

export function ChapterNav({ activeNav, onNavigate, variant = 'horizontal' }: ChapterNavProps) {
  return (
    <nav
      aria-label="Main navigation"
      className={`chapter-nav chapter-nav--${variant}`}
    >
      <ol className="chapter-nav-list">
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.label
          const chapter = CHAPTER_NUMBERS[item.label] ?? '·'
          return (
            <li key={item.label}>
              <button
                type="button"
                className={`chapter-nav-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.label)
                  scrollToSection(item.sectionId)
                }}
              >
                <span className="chapter-num" aria-hidden="true">
                  {chapter}
                </span>
                <span className="chapter-label">{item.label}</span>
                {item.badge ? <span className="chapter-badge">{item.badge}</span> : null}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}