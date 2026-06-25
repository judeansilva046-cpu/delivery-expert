import { z } from 'zod'

export const AdminUserUpdateSchema = z.object({
  id: z.string().uuid(),
  role: z.enum([
    'admin_master',
    'owner',
    'manager',
    'finance',
    'stock',
    'purchases',
    'hr',
    'operator',
    'viewer',
  ]),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
})

export type AdminUserUpdate = z.infer<typeof AdminUserUpdateSchema>

export const SystemConfigSchema = z.object({
  max_restaurants_free: z.number().positive(),
  max_restaurants_pro: z.number().positive(),
  max_restaurants_enterprise: z.number().positive(),
  max_users_free: z.number().positive(),
  max_users_pro: z.number().positive(),
  max_users_enterprise: z.number().positive(),
  stripe_enabled: z.boolean().default(true),
  maintenance_mode: z.boolean().default(false),
  maintenance_message: z.string().optional(),
  api_rate_limit: z.number().positive().default(1000),
  registration_enabled: z.boolean().default(true),
})

export type SystemConfig = z.infer<typeof SystemConfigSchema>
