/**
 * Shared numeric guards for emission and exposure calculators.
 * Invalid inputs are clamped or replaced so results stay deterministic.
 */

export function clampNonNegativeFinite(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback
  return Math.max(0, value)
}

export function clampOccupancy(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.max(1, Math.floor(value))
}

export function clampAqi(value: number | null): number | null {
  if (value === null) return null
  if (!Number.isFinite(value)) return null
  return Math.min(500, Math.max(0, value))
}

export function clampOutdoorMinutes(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(480, Math.max(0, Math.floor(value)))
}
