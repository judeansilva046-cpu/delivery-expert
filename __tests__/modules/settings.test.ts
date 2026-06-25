import { describe, it, expect } from '@jest/globals';
import {
  RestaurantSettingsSchema,
  RestaurantSettingsUpdateSchema,
  NotificationSettingsSchema,
  UserPreferencesSchema,
  type RestaurantSettings,
  type RestaurantSettingsUpdate,
  type NotificationSettings,
  type UserPreferences,
} from '@/lib/validators/settings';

describe('Settings Module - Unit Tests', () => {
  const validRestaurantSettings: RestaurantSettings = {
    restaurant_id: '550e8400-e29b-41d4-a716-446655440000',
    restaurant_name: 'Restaurante Exemplo',
    cnpj: '12345678901234',
    email: 'contato@restaurante.com',
    phone: '11999999999',
    address: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    zipcode: '01234567',
    operating_hours_open: '11:00',
    operating_hours_close: '23:00',
  };

  describe('RestaurantSettingsSchema', () => {
    it('should validate correct restaurant settings', () => {
      const result = RestaurantSettingsSchema.safeParse(validRestaurantSettings);
      expect(result.success).toBe(true);
    });

    it('should reject invalid CNPJ format', () => {
      const invalid = { ...validRestaurantSettings, cnpj: '123' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid email', () => {
      const invalid = { ...validRestaurantSettings, email: 'invalid-email' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid phone (less than 10 digits)', () => {
      const invalid = { ...validRestaurantSettings, phone: '119999' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid state code (not 2 characters)', () => {
      const invalid = { ...validRestaurantSettings, state: 'SPP' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid zipcode format', () => {
      const invalid = { ...validRestaurantSettings, zipcode: '012345' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid time format', () => {
      const invalid = { ...validRestaurantSettings, operating_hours_open: '1100' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject short restaurant name', () => {
      const invalid = { ...validRestaurantSettings, restaurant_name: 'AB' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject short address', () => {
      const invalid = { ...validRestaurantSettings, address: 'Rua A' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should set default timezone', () => {
      const result = RestaurantSettingsSchema.safeParse(validRestaurantSettings);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.timezone).toBe('America/Sao_Paulo');
      }
    });

    it('should set default currency to BRL', () => {
      const result = RestaurantSettingsSchema.safeParse(validRestaurantSettings);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.currency).toBe('BRL');
      }
    });

    it('should set default language to Portuguese', () => {
      const result = RestaurantSettingsSchema.safeParse(validRestaurantSettings);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.language).toBe('pt');
      }
    });

    it('should validate tax rate between 0-100', () => {
      const valid = { ...validRestaurantSettings, default_tax_rate: 15 };
      const result = RestaurantSettingsSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject negative tax rate', () => {
      const invalid = { ...validRestaurantSettings, default_tax_rate: -5 };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject tax rate > 100', () => {
      const invalid = { ...validRestaurantSettings, default_tax_rate: 150 };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should accept 10 digit phone', () => {
      const valid = { ...validRestaurantSettings, phone: '1133334444' };
      const result = RestaurantSettingsSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should accept 11 digit phone', () => {
      const valid = { ...validRestaurantSettings, phone: '11999999999' };
      const result = RestaurantSettingsSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });
  });

  describe('RestaurantSettingsUpdateSchema', () => {
    it('should allow partial updates', () => {
      const update: RestaurantSettingsUpdate = {
        restaurant_name: 'Novo Nome',
        email: 'newemail@example.com',
      };
      const result = RestaurantSettingsUpdateSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    it('should allow empty update', () => {
      const result = RestaurantSettingsUpdateSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject restaurant_id in update', () => {
      const invalid: any = {
        restaurant_id: '550e8400-e29b-41d4-a716-446655440000',
      };
      const result = RestaurantSettingsUpdateSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('NotificationSettingsSchema', () => {
    const validNotifications: NotificationSettings = {
      restaurant_id: '550e8400-e29b-41d4-a716-446655440000',
      email_on_new_order: true,
      email_on_delivery: true,
      sms_notifications: false,
      daily_summary: true,
      low_inventory_alerts: true,
      alert_threshold: 10,
    };

    it('should validate correct notification settings', () => {
      const result = NotificationSettingsSchema.safeParse(validNotifications);
      expect(result.success).toBe(true);
    });

    it('should set default values', () => {
      const minimal = { restaurant_id: '550e8400-e29b-41d4-a716-446655440000' };
      const result = NotificationSettingsSchema.safeParse(minimal);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email_on_new_order).toBe(true);
        expect(result.data.email_on_delivery).toBe(true);
        expect(result.data.daily_summary).toBe(true);
        expect(result.data.low_inventory_alerts).toBe(true);
      }
    });

    it('should reject alert_threshold < 1', () => {
      const invalid = { ...validNotifications, alert_threshold: 0 };
      const result = NotificationSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject alert_threshold > 100', () => {
      const invalid = { ...validNotifications, alert_threshold: 101 };
      const result = NotificationSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('UserPreferencesSchema', () => {
    const validPreferences: UserPreferences = {
      user_id: '550e8400-e29b-41d4-a716-446655440000',
      theme: 'dark',
      language: 'pt',
      notifications_enabled: true,
      sidebar_collapsed: false,
      items_per_page: 10,
    };

    it('should validate correct user preferences', () => {
      const result = UserPreferencesSchema.safeParse(validPreferences);
      expect(result.success).toBe(true);
    });

    it('should accept light theme', () => {
      const valid = { ...validPreferences, theme: 'light' as const };
      const result = UserPreferencesSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject invalid theme', () => {
      const invalid = { ...validPreferences, theme: 'rainbow' };
      const result = UserPreferencesSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should set default theme to dark', () => {
      const minimal = { user_id: '550e8400-e29b-41d4-a716-446655440000' };
      const result = UserPreferencesSchema.safeParse(minimal);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.theme).toBe('dark');
      }
    });

    it('should validate items_per_page between 5-100', () => {
      const valid5 = { ...validPreferences, items_per_page: 5 };
      const valid100 = { ...validPreferences, items_per_page: 100 };

      expect(UserPreferencesSchema.safeParse(valid5).success).toBe(true);
      expect(UserPreferencesSchema.safeParse(valid100).success).toBe(true);
    });

    it('should reject items_per_page < 5', () => {
      const invalid = { ...validPreferences, items_per_page: 4 };
      const result = UserPreferencesSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject items_per_page > 100', () => {
      const invalid = { ...validPreferences, items_per_page: 101 };
      const result = UserPreferencesSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('Settings Validation Coverage', () => {
    it('should validate restaurant with all fields', () => {
      const full = {
        ...validRestaurantSettings,
        timezone: 'America/Rio_Branco',
        currency: 'USD',
        language: 'en',
        default_tax_rate: 25,
      };
      const result = RestaurantSettingsSchema.safeParse(full);
      expect(result.success).toBe(true);
    });

    it('should provide meaningful error for invalid CNPJ', () => {
      const invalid = { ...validRestaurantSettings, cnpj: 'invalid' };
      const result = RestaurantSettingsSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });
  });
});
