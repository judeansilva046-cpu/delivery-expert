import { AdminUserUpdateSchema, SystemConfigSchema } from '@/lib/validators/admin'

describe('Admin Module', () => {
  describe('AdminUserUpdateSchema', () => {
    it('should validate user role update', () => {
      const validData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        role: 'manager',
      }

      const result = AdminUserUpdateSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid UUID', () => {
      const invalidData = {
        id: 'invalid-uuid',
        role: 'manager',
      }

      const result = AdminUserUpdateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject invalid role', () => {
      const invalidData = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        role: 'super_admin',
      }

      const result = AdminUserUpdateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should allow all valid roles', () => {
      const roles = [
        'admin_master',
        'owner',
        'manager',
        'finance',
        'stock',
        'purchases',
        'hr',
        'operator',
        'viewer',
      ]

      roles.forEach((role) => {
        const data = {
          id: '123e4567-e89b-12d3-a456-426614174000',
          role: role as any,
        }

        const result = AdminUserUpdateSchema.safeParse(data)
        expect(result.success).toBe(true)
      })
    })
  })

  describe('SystemConfigSchema', () => {
    it('should validate system configuration', () => {
      const validConfig = {
        max_restaurants_free: 1,
        max_restaurants_pro: 3,
        max_restaurants_enterprise: 999,
        max_users_free: 5,
        max_users_pro: 20,
        max_users_enterprise: 999,
        stripe_enabled: true,
        maintenance_mode: false,
        api_rate_limit: 1000,
        registration_enabled: true,
      }

      const result = SystemConfigSchema.safeParse(validConfig)
      expect(result.success).toBe(true)
    })

    it('should reject zero or negative limits', () => {
      const invalidConfig = {
        max_restaurants_free: 0,
        max_restaurants_pro: 3,
        max_restaurants_enterprise: 999,
        max_users_free: 5,
        max_users_pro: 20,
        max_users_enterprise: 999,
      }

      const result = SystemConfigSchema.safeParse(invalidConfig)
      expect(result.success).toBe(false)
    })

    it('should allow maintenance message when mode is enabled', () => {
      const config = {
        max_restaurants_free: 1,
        max_restaurants_pro: 3,
        max_restaurants_enterprise: 999,
        max_users_free: 5,
        max_users_pro: 20,
        max_users_enterprise: 999,
        maintenance_mode: true,
        maintenance_message: 'Sistema em manutenção',
      }

      const result = SystemConfigSchema.safeParse(config)
      expect(result.success).toBe(true)
    })
  })
})
