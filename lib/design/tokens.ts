/** Design tokens consumed by components (CSS mirrors these in globals / editorial-design). */
export const tokens = {
  fontDisplay: 'var(--font-display)',
  fontBody: 'var(--font-body)',
  radiusSharp: '2px',
  radiusSoft: '4px',
  spaceSection: 'clamp(2.5rem, 5vw, 4.5rem)',
  contentMax: '72rem',
  ink: 'var(--foreground)',
  inkMuted: 'var(--text-secondary)',
  inkFaint: 'var(--text-tertiary)',
  surface: 'var(--background)',
  surfaceRaised: 'var(--card)',
  line: 'var(--border)',
  forest: 'var(--primary)',
} as const