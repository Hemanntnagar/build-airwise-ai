import { z } from 'zod'
import { HOUSEHOLD_FOCUS_OPTIONS, SENSITIVITY_LEVELS } from '@/lib/profile/schemas'

export const assistantRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  city: z.string().min(1).max(60),
  region: z.string().min(1).max(80).optional(),
  aqi: z.number().min(0).max(1000).nullable(),
  pm25: z.number().min(0).max(10000).nullable(),
  pm10: z.number().min(0).max(10000).nullable(),
  temperature: z.number().min(-60).max(60).nullable().optional(),
  humidity: z.number().min(0).max(100).nullable().optional(),
  windSpeed: z.number().min(0).max(300).nullable().optional(),
  isDemo: z.boolean().default(false),
  language: z.enum(['en', 'hi', 'hinglish']).default('en'),
  sensitivity: z.enum(SENSITIVITY_LEVELS).optional(),
  hasIndoorPurifier: z.boolean().optional(),
  householdFocus: z
    .array(z.enum(HOUSEHOLD_FOCUS_OPTIONS))
    .max(HOUSEHOLD_FOCUS_OPTIONS.length)
    .optional(),
})
