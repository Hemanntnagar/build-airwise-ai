import type { AqiStatus } from '@/lib/types'

export type AtmospherePalette = {
  skyTop: string
  skyMid: string
  skyHorizon: string
  haze: string
  silhouette: string
  accent: string
}

const PALETTES: Record<AqiStatus['color'], AtmospherePalette> = {
  green: {
    skyTop: '#c8ddd4',
    skyMid: '#dfece6',
    skyHorizon: '#eef4f0',
    haze: 'rgba(72, 118, 96, 0.12)',
    silhouette: '#2a3d34',
    accent: '#3d7a5c',
  },
  yellow: {
    skyTop: '#d9cdb0',
    skyMid: '#e8dfc8',
    skyHorizon: '#f2ecdf',
    haze: 'rgba(158, 132, 68, 0.18)',
    silhouette: '#3a3428',
    accent: '#8a7340',
  },
  orange: {
    skyTop: '#d4c0ad',
    skyMid: '#e5d4c4',
    skyHorizon: '#efe6dc',
    haze: 'rgba(168, 102, 58, 0.22)',
    silhouette: '#3d3229',
    accent: '#a8653a',
  },
  red: {
    skyTop: '#c9b4ad',
    skyMid: '#dcc8c2',
    skyHorizon: '#ead9d4',
    haze: 'rgba(148, 72, 58, 0.28)',
    silhouette: '#3a2c29',
    accent: '#9a4f42',
  },
  purple: {
    skyTop: '#bfb4b8',
    skyMid: '#d4c9cd',
    skyHorizon: '#e4d9dc',
    haze: 'rgba(108, 82, 98, 0.26)',
    silhouette: '#352f33',
    accent: '#6c5262',
  },
  maroon: {
    skyTop: '#a89a9c',
    skyMid: '#bfb1b3',
    skyHorizon: '#d4c8ca',
    haze: 'rgba(72, 48, 52, 0.35)',
    silhouette: '#2a2224',
    accent: '#5c3d42',
  },
  slate: {
    skyTop: '#b8c0bc',
    skyMid: '#cfd6d2',
    skyHorizon: '#e2e8e5',
    haze: 'rgba(70, 80, 76, 0.15)',
    silhouette: '#323a36',
    accent: '#5a6760',
  },
}

export function atmosphereForStatus(status: AqiStatus): AtmospherePalette {
  return PALETTES[status.color] ?? PALETTES.slate
}

export function atmosphereCssVars(palette: AtmospherePalette): Record<string, string> {
  return {
    '--atmo-sky-top': palette.skyTop,
    '--atmo-sky-mid': palette.skyMid,
    '--atmo-sky-horizon': palette.skyHorizon,
    '--atmo-haze': palette.haze,
    '--atmo-silhouette': palette.silhouette,
    '--atmo-accent': palette.accent,
  }
}