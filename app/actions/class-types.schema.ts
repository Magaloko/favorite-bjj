import { z } from 'zod'

export const classTypeSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Name ist Pflicht').max(100),
  description: z.string().max(500).optional(),
  level: z.enum(['beginner', 'all', 'advanced', 'kids']),
  gi: z.boolean(),
  image_url: z.string().url().nullable().optional(),
  value_proposition: z.string().max(300).nullable().optional(),
  benefits: z.array(z.string().max(100)).max(6).default([]),
  sessions_per_week: z.number().int().positive().nullable().optional(),
  sort_order: z.number().int().default(0),
  discipline: z.enum(['bjj', 'wrestle_jitsu', 'kids_bjj']).default('bjj'),
})
