import { describe, it, expect } from '@jest/globals';
import {
  AdminUserSchema,
  AdminUserUpdateSchema,
  AuditLogSchema,
  BackupConfigSchema,
  SystemHealthSchema,
  SecurityPolicySchema,
  type AdminUser,
  type AuditLog,
  type BackupConfig,
  type SystemHealth,
  type SecurityPolicy,
} from '@/lib/validators/admin';

describe('Admin Module - Unit Tests', () => {
  const validAdminUser: AdminUser = {
    user_id: '550e8400-e29b-41d4-a716-446655440000',
    restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'admin@example.com',
    role: 'owner',
    permissions: [
      'view_dashboard',
      'manage_recipes',
      'manage_inventory',
      'manage_purchases',
      'manage_suppliers',
      'manage_pricing',
      'manage_team',
      'manage_reports',
      'manage_settings',
      'manage_finance',
    ],
    is_active: true,
  };

  describe('AdminUserSchema', () => {
    it('should validate correct admin user', () => {
      const result = AdminUserSchema.safeParse(validAdminUser);
      expect(result.success).toBe(true);
    });

    it('should validate owner role', () => {
      const result = AdminUserSchema.safeParse(validAdminUser);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.role).toBe('owner');
      }
    });

    it('should validate manager role', () => {
      const manager = { ...validAdminUser, role: 'manager' as const };
      const result = AdminUserSchema.safeParse(manager);
      expect(result.success).toBe(true);
    });

    it('should validate staff role', () => {
      const staff = { ...validAdminUser, role: 'staff' as const };
      const result = AdminUserSchema.safeParse(staff);
      expect(result.success).toBe(true);
    });

    it('should reject invalid role', () => {
      const invalid: any = { ...validAdminUser, role: 'superuser' };
      const result = AdminUserSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject invalid email', () => {
      const invalid = { ...validAdminUser, email: 'invalid-email' };
      const result = AdminUserSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate multiple permissions', () => {
      const result = AdminUserSchema.safeParse(validAdminUser);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.permissions.length).toBeGreaterThan(0);
      }
    });

    it('should validate empty permissions array', () => {
      const noPerms = { ...validAdminUser, permissions: [] };
      const result = AdminUserSchema.safeParse(noPerms);
      expect(result.success).toBe(true);
    });

    it('should set default is_active to true', () => {
      const { is_active, ...withoutActive } = validAdminUser;
      const result = AdminUserSchema.safeParse(withoutActive);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.is_active).toBe(true);
      }
    });

    it('should allow is_active to be false', () => {
      const inactive = { ...validAdminUser, is_active: false };
      const result = AdminUserSchema.safeParse(inactive);
      expect(result.success).toBe(true);
    });

    it('should validate each permission type', () => {
      const permissions = [
        'view_dashboard',
        'manage_recipes',
        'manage_inventory',
        'manage_purchases',
        'manage_suppliers',
        'manage_pricing',
        'manage_team',
        'manage_reports',
        'manage_settings',
        'manage_finance',
      ];

      for (const perm of permissions) {
        const user = { ...validAdminUser, permissions: [perm] };
        const result = AdminUserSchema.safeParse(user);
        expect(result.success).toBe(true);
      }
    });

    it('should reject invalid permission', () => {
      const invalid: any = { ...validAdminUser, permissions: ['invalid_perm'] };
      const result = AdminUserSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('AdminUserUpdateSchema', () => {
    it('should allow partial updates', () => {
      const update = {
        role: 'manager' as const,
        is_active: false,
      };
      const result = AdminUserUpdateSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    it('should allow empty update', () => {
      const result = AdminUserUpdateSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject user_id in update', () => {
      const invalid: any = { user_id: '550e8400-e29b-41d4-a716-446655440000' };
      const result = AdminUserUpdateSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject restaurant_id in update', () => {
      const invalid: any = { restaurant_id: '550e8400-e29b-41d4-a716-446655440000' };
      const result = AdminUserUpdateSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('AuditLogSchema', () => {
    const validAuditLog: AuditLog = {
      id: '550e8400-e29b-41d4-a716-446655440002',
      restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
      user_id: '550e8400-e29b-41d4-a716-446655440000',
      action: 'create_recipe',
      entity_type: 'recipe',
      entity_id: '550e8400-e29b-41d4-a716-446655440003',
      changes: { name: 'Pizza Margherita', cost: 12.5 },
      timestamp: new Date(),
    };

    it('should validate correct audit log', () => {
      const result = AuditLogSchema.safeParse(validAuditLog);
      expect(result.success).toBe(true);
    });

    it('should reject short action', () => {
      const invalid = { ...validAuditLog, action: 'ab' };
      const result = AuditLogSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate all entity types', () => {
      const entityTypes = ['recipe', 'inventory', 'purchase', 'supplier', 'pricing', 'user', 'settings', 'report'];

      for (const type of entityTypes) {
        const log = { ...validAuditLog, entity_type: type as any };
        const result = AuditLogSchema.safeParse(log);
        expect(result.success).toBe(true);
      }
    });

    it('should accept optional changes', () => {
      const { changes, ...withoutChanges } = validAuditLog;
      const result = AuditLogSchema.safeParse(withoutChanges);
      expect(result.success).toBe(true);
    });

    it('should accept optional ip_address', () => {
      const { ip_address, ...withoutIP } = validAuditLog;
      const result = AuditLogSchema.safeParse(withoutIP);
      expect(result.success).toBe(true);
    });

    it('should accept optional user_agent', () => {
      const { user_agent, ...withoutAgent } = validAuditLog;
      const result = AuditLogSchema.safeParse(withoutAgent);
      expect(result.success).toBe(true);
    });

    it('should set default timestamp', () => {
      const { timestamp, ...withoutTimestamp } = validAuditLog;
      const result = AuditLogSchema.safeParse(withoutTimestamp);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.timestamp).toBeInstanceOf(Date);
      }
    });
  });

  describe('BackupConfigSchema', () => {
    const validBackupConfig: BackupConfig = {
      restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
      backup_frequency: 'daily',
      backup_retention_days: 30,
      auto_backup_enabled: true,
      backup_storage_location: 'cloud',
    };

    it('should validate correct backup config', () => {
      const result = BackupConfigSchema.safeParse(validBackupConfig);
      expect(result.success).toBe(true);
    });

    it('should validate weekly frequency', () => {
      const weekly = { ...validBackupConfig, backup_frequency: 'weekly' as const };
      const result = BackupConfigSchema.safeParse(weekly);
      expect(result.success).toBe(true);
    });

    it('should validate monthly frequency', () => {
      const monthly = { ...validBackupConfig, backup_frequency: 'monthly' as const };
      const result = BackupConfigSchema.safeParse(monthly);
      expect(result.success).toBe(true);
    });

    it('should validate retention between 1-365 days', () => {
      const valid1 = { ...validBackupConfig, backup_retention_days: 1 };
      const valid365 = { ...validBackupConfig, backup_retention_days: 365 };

      expect(BackupConfigSchema.safeParse(valid1).success).toBe(true);
      expect(BackupConfigSchema.safeParse(valid365).success).toBe(true);
    });

    it('should reject retention < 1', () => {
      const invalid = { ...validBackupConfig, backup_retention_days: 0 };
      const result = BackupConfigSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject retention > 365', () => {
      const invalid = { ...validBackupConfig, backup_retention_days: 366 };
      const result = BackupConfigSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should accept local storage location', () => {
      const local = { ...validBackupConfig, backup_storage_location: 'local' as const };
      const result = BackupConfigSchema.safeParse(local);
      expect(result.success).toBe(true);
    });
  });

  describe('SystemHealthSchema', () => {
    const validHealth: SystemHealth = {
      restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
      database_status: 'healthy',
      api_response_time_ms: 145,
      storage_usage_percent: 65,
      last_check_at: new Date(),
      issues: [],
    };

    it('should validate correct system health', () => {
      const result = SystemHealthSchema.safeParse(validHealth);
      expect(result.success).toBe(true);
    });

    it('should validate database status: degraded', () => {
      const degraded = { ...validHealth, database_status: 'degraded' as const };
      const result = SystemHealthSchema.safeParse(degraded);
      expect(result.success).toBe(true);
    });

    it('should validate database status: unavailable', () => {
      const unavailable = { ...validHealth, database_status: 'unavailable' as const };
      const result = SystemHealthSchema.safeParse(unavailable);
      expect(result.success).toBe(true);
    });

    it('should reject negative api_response_time_ms', () => {
      const invalid = { ...validHealth, api_response_time_ms: -10 };
      const result = SystemHealthSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject storage_usage > 100%', () => {
      const invalid = { ...validHealth, storage_usage_percent: 101 };
      const result = SystemHealthSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate issues array', () => {
      const withIssues = { ...validHealth, issues: ['Database slow', 'Memory high'] };
      const result = SystemHealthSchema.safeParse(withIssues);
      expect(result.success).toBe(true);
    });
  });

  describe('SecurityPolicySchema', () => {
    const validPolicy: SecurityPolicy = {
      restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
      password_min_length: 8,
      password_require_special_chars: true,
      password_require_numbers: true,
      password_expiry_days: 90,
      mfa_required: false,
      session_timeout_minutes: 30,
      ip_whitelist: [],
      data_encryption_enabled: true,
    };

    it('should validate correct security policy', () => {
      const result = SecurityPolicySchema.safeParse(validPolicy);
      expect(result.success).toBe(true);
    });

    it('should validate password_min_length between 6-20', () => {
      const valid6 = { ...validPolicy, password_min_length: 6 };
      const valid20 = { ...validPolicy, password_min_length: 20 };

      expect(SecurityPolicySchema.safeParse(valid6).success).toBe(true);
      expect(SecurityPolicySchema.safeParse(valid20).success).toBe(true);
    });

    it('should reject password_min_length < 6', () => {
      const invalid = { ...validPolicy, password_min_length: 5 };
      const result = SecurityPolicySchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should reject password_min_length > 20', () => {
      const invalid = { ...validPolicy, password_min_length: 21 };
      const result = SecurityPolicySchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate password_expiry_days 0-365', () => {
      const valid0 = { ...validPolicy, password_expiry_days: 0 };
      const valid365 = { ...validPolicy, password_expiry_days: 365 };

      expect(SecurityPolicySchema.safeParse(valid0).success).toBe(true);
      expect(SecurityPolicySchema.safeParse(valid365).success).toBe(true);
    });

    it('should reject password_expiry_days > 365', () => {
      const invalid = { ...validPolicy, password_expiry_days: 366 };
      const result = SecurityPolicySchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate session_timeout_minutes 5-1440', () => {
      const valid5 = { ...validPolicy, session_timeout_minutes: 5 };
      const valid1440 = { ...validPolicy, session_timeout_minutes: 1440 };

      expect(SecurityPolicySchema.safeParse(valid5).success).toBe(true);
      expect(SecurityPolicySchema.safeParse(valid1440).success).toBe(true);
    });

    it('should reject session_timeout_minutes < 5', () => {
      const invalid = { ...validPolicy, session_timeout_minutes: 4 };
      const result = SecurityPolicySchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('should validate IP whitelist', () => {
      const withIPs = { ...validPolicy, ip_whitelist: ['192.168.1.1', '10.0.0.1'] };
      const result = SecurityPolicySchema.safeParse(withIPs);
      expect(result.success).toBe(true);
    });

    it('should reject invalid IP address', () => {
      const invalid: any = { ...validPolicy, ip_whitelist: ['not-an-ip'] };
      const result = SecurityPolicySchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('Admin Module Coverage', () => {
    it('should validate owner with all permissions', () => {
      const result = AdminUserSchema.safeParse(validAdminUser);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.permissions.length).toBe(10);
      }
    });

    it('should handle edge case: minimum password requirement', () => {
      const minimal = {
        restaurant_id: '550e8400-e29b-41d4-a716-446655440001',
        password_min_length: 6,
      };
      // Only testing the field validation
      const result = SecurityPolicySchema.safeParse({
        ...minimal,
        password_require_special_chars: false,
        password_require_numbers: false,
        password_expiry_days: 0,
        mfa_required: false,
        session_timeout_minutes: 5,
        ip_whitelist: [],
        data_encryption_enabled: false,
      });
      expect(result.success).toBe(true);
    });
  });
});
