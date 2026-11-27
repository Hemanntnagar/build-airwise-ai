import { z } from 'zod'
import { lifestyleProfileSchema } from '@/lib/profile/schemas'

export const routineItemSchema = z.object({
  time: z.string().trim().min(1).max(40),
  title: z.string().trim().min(1).max(120),
  detail: z.string().trim().min(1).max(320),
  explanation: z.string().trim().min(1).max(280),
  icon: z.enum(['sunrise', 'activity', 'house', 'moon', 'wind']),
  priority: z.enum(['Low', 'Medium', 'High']),
  cost: z.string().trim().min(1).max(40),
  affordableAlternative: z.string().trim().min(1).max(160).default('No-cost steps first'),
})

export const dailyRoutineSchema = z.object({
  summary: z.string().trim().min(1).max(400),
  items: z.array(routineItemSchema).min(3).max(6),
  safetyNotes: z.array(z.string().trim().min(1).max(200)).min(1).max(4),
})

export type DailyRoutineItem = z.infer<typeof routineItemSchema>
export type DailyRoutine = z.infer<typeof dailyRoutineSchema>

export const dailyRoutineResponseSchema = dailyRoutineSchema.extend({
  source: z.enum(['gemini', 'rules']),
})

export type DailyRoutineResponse = z.infer<typeof dailyRoutineResponseSchema>

export const environmentalContextSchema = z.object({
  city: z.string().min(1).max(60),
  region: z.string().max(80),
  aqi: z.number().min(0).max(1000).nullable(),
  aqiLabel: z.string().min(1).max(40),
  pm25: z.number().min(0).max(10000).nullable(),
  pm10: z.number().min(0).max(10000).nullable(),
  temperature: z.number().min(-60).max(60).nullable(),
  humidity: z.number().min(0).max(100).nullable(),
  windSpeed: z.number().min(0).max(200).nullable(),
  isDemo: z.boolean(),
  profile: lifestyleProfileSchema,
})

export type EnvironmentalContext = z.infer<typeof environmentalContextSchema>

export const dailyRoutineRequestSchema = environmentalContextSchema
