-- ========================================
-- SETUP SUPABASE PARA MÓDULOS PRICING, SETTINGS E ADMIN
-- ========================================

-- 1. TABELA: integrations
CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stripe', 'zapier', 'google_analytics')),
  enabled BOOLEAN DEFAULT false,
  api_key TEXT,
  webhook_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(restaurant_id, type)
);

-- 2. TABELA: notification_settings
CREATE TABLE IF NOT EXISTS notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL UNIQUE REFERENCES restaurants(id) ON DELETE CASCADE,
  stock_alerts BOOLEAN DEFAULT true,
  expiry_alerts BOOLEAN DEFAULT true,
  purchase_alerts BOOLEAN DEFAULT true,
  finance_alerts BOOLEAN DEFAULT true,
  team_alerts BOOLEAN DEFAULT true,
  recipe_alerts BOOLEAN DEFAULT false,
  alert_time TIME DEFAULT '08:00:00',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. TABELA: system_settings (Singleton, admin only)
CREATE TABLE IF NOT EXISTS system_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  max_restaurants_free INTEGER DEFAULT 1,
  max_restaurants_pro INTEGER DEFAULT 3,
  max_restaurants_enterprise INTEGER DEFAULT 999,
  max_users_free INTEGER DEFAULT 5,
  max_users_pro INTEGER DEFAULT 20,
  max_users_enterprise INTEGER DEFAULT 999,
  stripe_enabled BOOLEAN DEFAULT true,
  maintenance_mode BOOLEAN DEFAULT false,
  maintenance_message TEXT,
  api_rate_limit INTEGER DEFAULT 1000,
  registration_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. CRIAR ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_integrations_restaurant_id ON integrations(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_integrations_type ON integrations(type);
CREATE INDEX IF NOT EXISTS idx_notification_settings_restaurant_id ON notification_settings(restaurant_id);

-- 5. RLS POLICIES

-- integrations RLS
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "integrations_restaurant_access" ON integrations
  FOR ALL
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE id = auth.uid()
    )
  );

-- notification_settings RLS
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notification_settings_restaurant_access" ON notification_settings
  FOR ALL
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE id = auth.uid()
    )
  );

-- system_settings RLS (Apenas admin_master)
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "system_settings_admin_only" ON system_settings
  FOR ALL
  USING (
    (SELECT role FROM users_profiles WHERE id = auth.uid()) = 'admin_master'
  );

-- 6. TRIGGER PARA atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_integrations_updated_at
  BEFORE UPDATE ON integrations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_settings_updated_at
  BEFORE UPDATE ON notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at
  BEFORE UPDATE ON system_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. INSERIR CONFIGURAÇÕES DE SISTEMA DEFAULT
INSERT INTO system_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 8. COMENTÁRIOS NAS TABELAS
COMMENT ON TABLE integrations IS 'Configurações de integrações por restaurante (Stripe, Zapier, Google Analytics)';
COMMENT ON TABLE notification_settings IS 'Preferências de notificações por restaurante';
COMMENT ON TABLE system_settings IS 'Configurações globais do sistema (admin only)';

-- ========================================
-- VERIFICAR TABELAS EXISTENTES NECESSÁRIAS
-- ========================================

-- restaurants (já deve existir)
-- users_profiles (já deve existir, com coluna preferences JSON)
-- recipes (já deve existir)
-- subscriptions (verificar se existe)

-- Se subscriptions não existir, criar:
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL CHECK (plan_id IN ('free', 'pro', 'enterprise')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired')),
  start_date TIMESTAMP DEFAULT NOW(),
  end_date TIMESTAMP,
  billing_email TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, plan_id)
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant_id ON subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

