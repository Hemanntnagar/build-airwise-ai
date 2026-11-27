import { z } from 'zod'
import { TRANSPORT_MODES } from '@/lib/types'

export const HOUSEHOLD_FOCUS_OPTIONS = [
  'Children',
  'Older adults',
  'Outdoor workers',
  'Extra caution',
] as const

export const SENSITIVITY_LEVELS = ['none', 'mild', 'moderate', 'high'] as const
export const ACTIVITY_LEVELS = ['low', 'moderate', 'high'] as const

export const lifestyleProfileSchema = z.object({
  displayName: z.string().trim().max(40).default(''),
  sensitivity: z.enum(SENSITIVITY_LEVELS).default('none'),
  activityLevel: z.enum(ACTIVITY_LEVELS).default('moderate'),
  commuteMode: z.enum(TRANSPORT_MODES).default('transit'),
  householdFocus: z
    .array(z.enum(HOUSEHOLD_FOCUS_OPTIONS))
    .max(HOUSEHOLD_FOCUS_OPTIONS.length)
    .default([]),
  outdoorMinutesTypical: z.number().int().min(0).max(180).default(45),
  hasIndoorPurifier: z.boolean().default(false),
  onboardingCompleted: z.boolean().default(false),
  updatedAt: z.string().datetime().optional(),
})

export type LifestyleProfile = z.infer<typeof lifestyleProfileSchema>

export const lifestyleProfilePatchSchema = lifestyleProfileSchema
  .partial()
  .omit({ updatedAt: true })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one profile field is required',
  })

export function createDefaultLifestyleProfile(): LifestyleProfile {
  return lifestyleProfileSchema.parse({})
}

export function mergeLifestyleProfile(
  base: LifestyleProfile,
  patch: z.infer<typeof lifestyleProfilePatchSchema>,
): LifestyleProfile {
  return lifestyleProfileSchema.parse({
    ...base,
    ...patch,
    updatedAt: new Date().toISOString(),
  })
}
