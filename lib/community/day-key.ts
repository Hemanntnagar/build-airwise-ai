/** UTC calendar day for deduplication buckets. */
export function communityDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}
