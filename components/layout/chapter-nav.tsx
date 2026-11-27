'use client'

import { DASHBOARD_VIEWS, type NavLabel } from '@/lib/navigation'

type ChapterNavProps = {
  activeNav: string
  onNavigate: (label: NavLabel) => void
  variant?: 'horizontal' | 'vertical'
}

const CHAPTER_NUMBERS: Partial<Record<NavLabel, string>> = {
  Overview: '01',
  'My Daily Plan': '02',
  'Indoor Air': '03',
  'Green Commute': '04',
  'Family Protection': '05',
  Community: '06',
  'AI Assistant': '07',
  Settings: '08',
}

export function ChapterNav({ activeNav, onNavigate, variant = 'horizontal' }: ChapterNavProps) {
  return (
    <nav aria-label="Main navigation" className={`chapter-nav chapter-nav--${variant}`}>
      <ol className="chapter-nav-list">
        {DASHBOARD_VIEWS.map((item) => {
          const isActive = activeNav === item.label
          const chapter = CHAPTER_NUMBERS[item.label] ?? '·'
          return (
            <li key={item.label}>
              <button
                type="button"
                className={`chapter-nav-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.label)}
              >
                <span className="chapter-num" aria-hidden="true">
                  {chapter}
                </span>
                <span className="chapter-label">{item.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}