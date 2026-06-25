import {
  SettingsCompanySchema,
  SettingsPreferencesSchema,
  SettingsIntegrationsSchema,
  SettingsNotificationsSchema,
} from '@/lib/validators/settings'

describe('Settings Validators', () => {
  describe('SettingsCompanySchema', () => {
    it('should validate valid company settings', () => {
      const validData = {
        restaurant_name: 'Meu Restaurante',
        email: 'contact@restaurante.com',
        phone: '11999999999',
        address: 'Rua Principal, 123',
        city: 'São Paulo',
        state: 'SP',
        zipcode: '01310100',
        website: 'https://restaurante.com',
      }

      const result = SettingsCompanySchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const invalidData = {
        restaurant_name: 'Meu Restaurante',
        email: 'invalid-email',
        phone: '11999999999',
      }

      const result = SettingsCompanySchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should reject invalid zipcode format', () => {
      const invalidData = {
        restaurant_name: 'Meu Restaurante',
        email: 'contact@restaurante.com',
        phone: '11999999999',
        zipcode: '123',
      }

      const result = SettingsCompanySchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should accept valid zipcode formats', () => {
      const validData1 = {
        restaurant_name: 'Meu Restaurante',
        email: 'contact@restaurante.com',
        phone: '11999999999',
        zipcode: '01310100',
      }

      const validData2 = {
        restaurant_name: 'Meu Restaurante',
        email: 'contact@restaurante.com',
        phone: '11999999999',
        zipcode: '01310-100',
      }

      expect(SettingsCompanySchema.safeParse(validData1).success).toBe(true)
      expect(SettingsCompanySchema.safeParse(validData2).success).toBe(true)
    })
  })

  describe('SettingsPreferencesSchema', () => {
    it('should validate default preferences', () => {
      const validData = {
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        currency: 'BRL',
        theme: 'dark',
        notifications_email: true,
        low_stock_alert_threshold: 20,
      }

      const result = SettingsPreferencesSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid alert threshold', () => {
      const invalidData = {
        language: 'pt-BR',
        low_stock_alert_threshold: 150,
      }

      const result = SettingsPreferencesSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })

    it('should provide default values', () => {
      const minimalData = {}
      const result = SettingsPreferencesSchema.safeParse(minimalData)
      expect(result.success).toBe(true)
    })
  })

  describe('SettingsIntegrationsSchema', () => {
    it('should validate integration settings', () => {
      const validData = {
        stripe_enabled: true,
        stripe_public_key: 'pk_live_xxx',
        zapier_enabled: false,
      }

      const result = SettingsIntegrationsSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('should reject invalid webhook URL', () => {
      const invalidData = {
        zapier_enabled: true,
        zapier_webhook_url: 'not-a-url',
      }

      const result = SettingsIntegrationsSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
    })
  })

  describe('SettingsNotificationsSchema', () => {
    it('should validate notification settings', () => {
      const validData = {
        stock_alerts: true,
        expiry_alerts: true,
        alert_time: '08:00',
      }

      const result = SettingsNotificationsSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })
  })
})
