import { z } from 'zod';

export const RestaurantSettingsSchema = z.object({
  restaurant_id: z.string().uuid('ID do restaurante inválido'),
  restaurant_name: z.string().min(3, 'Nome do restaurante deve ter no mínimo 3 caracteres').max(100),
  cnpj: z.string().regex(/^\d{14}$/, 'CNPJ deve conter 14 dígitos'),
  email: z.string().email('Email inválido'),
  phone: z.string().regex(/^\d{10,11}$/, 'Telefone deve conter 10 ou 11 dígitos'),
  address: z.string().min(10, 'Endereço inválido'),
  city: z.string().min(3, 'Cidade inválida'),
  state: z.string().length(2, 'UF deve conter 2 caracteres'),
  zipcode: z.string().regex(/^\d{8}$/, 'CEP deve conter 8 dígitos'),
  operating_hours_open: z.string().regex(/^\d{2}:\d{2}$/, 'Horário deve estar no formato HH:mm'),
  operating_hours_close: z.string().regex(/^\d{2}:\d{2}$/, 'Horário deve estar no formato HH:mm'),
  timezone: z.string().default('America/Sao_Paulo'),
  currency: z.string().length(3).default('BRL'),
  language: z.string().length(2).default('pt'),
  default_tax_rate: z.number().min(0).max(100).default(15),
  updated_at: z.date().optional(),
});

export type RestaurantSettings = z.infer<typeof RestaurantSettingsSchema>;

export const RestaurantSettingsUpdateSchema = RestaurantSettingsSchema.omit({
  restaurant_id: true,
  updated_at: true,
}).partial();

export type RestaurantSettingsUpdate = z.infer<typeof RestaurantSettingsUpdateSchema>;

export const NotificationSettingsSchema = z.object({
  restaurant_id: z.string().uuid(),
  email_on_new_order: z.boolean().default(true),
  email_on_delivery: z.boolean().default(true),
  sms_notifications: z.boolean().default(false),
  daily_summary: z.boolean().default(true),
  low_inventory_alerts: z.boolean().default(true),
  alert_threshold: z.number().min(1).max(100).default(10),
});

export type NotificationSettings = z.infer<typeof NotificationSettingsSchema>;

export const UserPreferencesSchema = z.object({
  user_id: z.string().uuid(),
  theme: z.enum(['light', 'dark']).default('dark'),
  language: z.string().length(2).default('pt'),
  notifications_enabled: z.boolean().default(true),
  sidebar_collapsed: z.boolean().default(false),
  items_per_page: z.number().min(5).max(100).default(10),
});

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
