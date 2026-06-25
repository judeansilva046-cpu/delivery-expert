-- Delivery Expert® - Database Schema
-- PostgreSQL + Supabase with Row Level Security (RLS)

-- ============================================================================
-- 1. TENANTS (Organizações)
-- ============================================================================

CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  document VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(255),
  logo_url TEXT,
  subscription_status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT tenants_email_unique UNIQUE (email)
);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants are viewable by authenticated users of the tenant"
  ON tenants
  FOR SELECT
  USING (
    auth.uid()::TEXT IN (
      SELECT user_id FROM users_profiles WHERE tenant_id = tenants.id
    )
    OR
    EXISTS (
      SELECT 1 FROM users_profiles
      WHERE users_profiles.id = auth.uid()::TEXT
      AND users_profiles.role = 'admin_master'
    )
  );

-- ============================================================================
-- 2. RESTAURANTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  description TEXT,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT restaurants_name_unique_per_tenant UNIQUE (tenant_id, name)
);

CREATE INDEX idx_restaurants_tenant_id ON restaurants(tenant_id);

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Restaurants are viewable by users of the tenant"
  ON restaurants
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT
    )
    OR
    EXISTS (
      SELECT 1 FROM users_profiles
      WHERE users_profiles.id = auth.uid()::TEXT
      AND users_profiles.role = 'admin_master'
    )
  );

-- ============================================================================
-- 3. ROLES & PERMISSIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  permissions JSONB DEFAULT '[]'::jsonb,
  is_system BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_roles_tenant_id ON roles(tenant_id);

ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Roles are viewable by users of the tenant"
  ON roles
  FOR SELECT
  USING (
    tenant_id IS NULL
    OR
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT
    )
  );

-- ============================================================================
-- 4. USERS & PROFILES
-- ============================================================================

CREATE TABLE IF NOT EXISTS users_profiles (
  id TEXT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  phone VARCHAR(20),
  role VARCHAR(50) NOT NULL DEFAULT 'operator',
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid REFERENCES restaurants(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT users_profiles_email_unique UNIQUE (email, tenant_id)
);

CREATE INDEX idx_users_profiles_tenant_id ON users_profiles(tenant_id);
CREATE INDEX idx_users_profiles_restaurant_id ON users_profiles(restaurant_id);
CREATE INDEX idx_users_profiles_email ON users_profiles(email);

ALTER TABLE users_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile and others in their tenant"
  ON users_profiles
  FOR SELECT
  USING (
    id = auth.uid()::TEXT
    OR
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT
    )
    OR
    EXISTS (
      SELECT 1 FROM users_profiles up
      WHERE up.id = auth.uid()::TEXT
      AND up.role = 'admin_master'
    )
  );

-- ============================================================================
-- 5. INGREDIENTS & RECIPES
-- ============================================================================

CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  unit VARCHAR(50) NOT NULL DEFAULT 'kg',
  current_stock DECIMAL(10, 2) DEFAULT 0,
  minimum_stock DECIMAL(10, 2) DEFAULT 0,
  cost_per_unit DECIMAL(10, 4) NOT NULL DEFAULT 0,
  supplier_id uuid,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT ingredients_name_unique_per_restaurant UNIQUE (restaurant_id, name)
);

CREATE INDEX idx_ingredients_tenant_id ON ingredients(tenant_id);
CREATE INDEX idx_ingredients_restaurant_id ON ingredients(restaurant_id);
CREATE INDEX idx_ingredients_current_stock ON ingredients(restaurant_id, current_stock);

ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ingredients are viewable by restaurant users"
  ON ingredients
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
    OR
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT
    )
  );

-- Recipes
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  image_url TEXT,
  yield DECIMAL(10, 2) NOT NULL DEFAULT 1,
  final_weight DECIMAL(10, 2),
  prep_time_minutes INT,
  preparation_mode TEXT,
  cost DECIMAL(10, 4) DEFAULT 0,
  cmv_percentage DECIMAL(5, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT recipes_name_unique_per_restaurant UNIQUE (restaurant_id, name)
);

CREATE INDEX idx_recipes_tenant_id ON recipes(tenant_id);
CREATE INDEX idx_recipes_restaurant_id ON recipes(restaurant_id);
CREATE INDEX idx_recipes_category ON recipes(restaurant_id, category);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Recipes are viewable by restaurant users"
  ON recipes
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- Recipe Ingredients (Junction table)
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity DECIMAL(10, 2) NOT NULL,
  unit VARCHAR(50),
  cost_per_unit DECIMAL(10, 4),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT recipe_ingredients_unique UNIQUE (recipe_id, ingredient_id)
);

CREATE INDEX idx_recipe_ingredients_recipe_id ON recipe_ingredients(recipe_id);
CREATE INDEX idx_recipe_ingredients_ingredient_id ON recipe_ingredients(ingredient_id);

ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Recipe ingredients are viewable by recipe users"
  ON recipe_ingredients
  FOR SELECT
  USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- 6. STOCK MANAGEMENT
-- ============================================================================

CREATE TABLE IF NOT EXISTS stock_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity DECIMAL(10, 2) NOT NULL,
  cost_per_unit DECIMAL(10, 4),
  expiry_date DATE,
  batch_number VARCHAR(100),
  received_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT stock_batches_positive_quantity CHECK (quantity > 0)
);

CREATE INDEX idx_stock_batches_tenant_id ON stock_batches(tenant_id);
CREATE INDEX idx_stock_batches_ingredient_id ON stock_batches(ingredient_id);
CREATE INDEX idx_stock_batches_expiry_date ON stock_batches(expiry_date);

ALTER TABLE stock_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Stock batches are viewable by restaurant users"
  ON stock_batches
  FOR SELECT
  USING (
    ingredient_id IN (
      SELECT id FROM ingredients WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- Stock Movements
CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit VARCHAR(50),
  notes TEXT,
  recipe_id uuid REFERENCES recipes(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT stock_movements_type_check CHECK (type IN ('entry', 'exit', 'adjustment', 'waste'))
);

CREATE INDEX idx_stock_movements_tenant_id ON stock_movements(tenant_id);
CREATE INDEX idx_stock_movements_ingredient_id ON stock_movements(ingredient_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(created_at DESC);

ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Stock movements are viewable by restaurant users"
  ON stock_movements
  FOR SELECT
  USING (
    ingredient_id IN (
      SELECT id FROM ingredients WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- 7. SUPPLIERS & PURCHASES
-- ============================================================================

CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  contact_name VARCHAR(255),
  phone VARCHAR(20),
  email VARCHAR(255),
  document VARCHAR(20),
  address TEXT,
  rating DECIMAL(3, 1),
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT suppliers_name_unique_per_restaurant UNIQUE (restaurant_id, name)
);

CREATE INDEX idx_suppliers_tenant_id ON suppliers(tenant_id);
CREATE INDEX idx_suppliers_restaurant_id ON suppliers(restaurant_id);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Suppliers are viewable by restaurant users"
  ON suppliers
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- Purchases
CREATE TABLE IF NOT EXISTS purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  created_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT purchases_status_check CHECK (status IN ('pending', 'confirmed', 'received', 'cancelled', 'invoiced'))
);

CREATE INDEX idx_purchases_tenant_id ON purchases(tenant_id);
CREATE INDEX idx_purchases_restaurant_id ON purchases(restaurant_id);
CREATE INDEX idx_purchases_supplier_id ON purchases(supplier_id);
CREATE INDEX idx_purchases_status ON purchases(restaurant_id, status);
CREATE INDEX idx_purchases_created_at ON purchases(created_at DESC);

ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Purchases are viewable by restaurant users"
  ON purchases
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- Purchase Items
CREATE TABLE IF NOT EXISTS purchase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
  quantity DECIMAL(10, 2) NOT NULL,
  unit VARCHAR(50),
  unit_price DECIMAL(10, 4) NOT NULL,
  subtotal DECIMAL(12, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,

  CONSTRAINT purchase_items_positive_quantity CHECK (quantity > 0),
  CONSTRAINT purchase_items_positive_price CHECK (unit_price >= 0)
);

CREATE INDEX idx_purchase_items_purchase_id ON purchase_items(purchase_id);
CREATE INDEX idx_purchase_items_ingredient_id ON purchase_items(ingredient_id);

ALTER TABLE purchase_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Purchase items are viewable by restaurant users"
  ON purchase_items
  FOR SELECT
  USING (
    purchase_id IN (
      SELECT id FROM purchases WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- 8. PRICING
-- ============================================================================

CREATE TABLE IF NOT EXISTS price_simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  base_cost DECIMAL(10, 4) NOT NULL DEFAULT 0,
  packaging_cost DECIMAL(10, 4) DEFAULT 0,
  delivery_tax DECIMAL(10, 4) DEFAULT 0,
  taxes DECIMAL(10, 4) DEFAULT 0,
  desired_margin DECIMAL(5, 2) NOT NULL DEFAULT 30,
  suggested_price DECIMAL(10, 4) GENERATED ALWAYS AS (
    CASE WHEN (desired_margin >= 100) THEN NULL
    ELSE base_cost / (1 - desired_margin / 100)
    END
  ) STORED,
  estimated_profit DECIMAL(10, 4) GENERATED ALWAYS AS (
    CASE WHEN (desired_margin >= 100) THEN NULL
    ELSE (base_cost / (1 - desired_margin / 100)) - base_cost - packaging_cost - delivery_tax - taxes
    END
  ) STORED,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_price_simulations_tenant_id ON price_simulations(tenant_id);
CREATE INDEX idx_price_simulations_recipe_id ON price_simulations(recipe_id);

ALTER TABLE price_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Price simulations are viewable by restaurant users"
  ON price_simulations
  FOR SELECT
  USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- 9. FINANCIAL
-- ============================================================================

CREATE TABLE IF NOT EXISTS financial_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  category VARCHAR(100),
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  cost_center VARCHAR(100),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_id uuid,
  reference_type VARCHAR(50),
  notes TEXT,
  created_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT financial_transactions_type_check CHECK (type IN ('income', 'expense')),
  CONSTRAINT financial_transactions_positive_amount CHECK (amount > 0)
);

CREATE INDEX idx_financial_transactions_tenant_id ON financial_transactions(tenant_id);
CREATE INDEX idx_financial_transactions_restaurant_id ON financial_transactions(restaurant_id);
CREATE INDEX idx_financial_transactions_transaction_date ON financial_transactions(restaurant_id, transaction_date DESC);
CREATE INDEX idx_financial_transactions_type ON financial_transactions(type);
CREATE INDEX idx_financial_transactions_category ON financial_transactions(restaurant_id, category);

ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Financial transactions are viewable by restaurant users"
  ON financial_transactions
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- ============================================================================
-- 10. TEAM & HR
-- ============================================================================

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  role VARCHAR(100),
  salary DECIMAL(12, 2),
  hired_date DATE,
  status VARCHAR(50) DEFAULT 'active',
  documents JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT employees_status_check CHECK (status IN ('active', 'inactive', 'on_leave', 'terminated'))
);

CREATE INDEX idx_employees_tenant_id ON employees(tenant_id);
CREATE INDEX idx_employees_restaurant_id ON employees(restaurant_id);
CREATE INDEX idx_employees_status ON employees(restaurant_id, status);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employees are viewable by restaurant users"
  ON employees
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- Schedules
CREATE TABLE IF NOT EXISTS schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  schedule_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT schedules_end_after_start CHECK (end_time > start_time OR end_time IS NULL)
);

CREATE INDEX idx_schedules_employee_id ON schedules(employee_id);
CREATE INDEX idx_schedules_schedule_date ON schedules(schedule_date);

ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schedules are viewable by restaurant users"
  ON schedules
  FOR SELECT
  USING (
    employee_id IN (
      SELECT id FROM employees WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- Days Off
CREATE TABLE IF NOT EXISTS days_off (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'vacation',
  reason TEXT,
  approved_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT days_off_type_check CHECK (type IN ('vacation', 'sick', 'personal', 'other')),
  CONSTRAINT days_off_end_after_start CHECK (end_date >= start_date)
);

CREATE INDEX idx_days_off_employee_id ON days_off(employee_id);
CREATE INDEX idx_days_off_dates ON days_off(start_date, end_date);

ALTER TABLE days_off ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Days off are viewable by restaurant users"
  ON days_off
  FOR SELECT
  USING (
    employee_id IN (
      SELECT id FROM employees WHERE restaurant_id IN (
        SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
      )
    )
  );

-- ============================================================================
-- 11. AI & AUDITORIA
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid REFERENCES restaurants(id) ON DELETE CASCADE,
  action VARCHAR(255) NOT NULL,
  input TEXT,
  output TEXT,
  tokens_used INT,
  cost_cents INT,
  created_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_ai_logs_tenant_id ON ai_logs(tenant_id);
CREATE INDEX idx_ai_logs_restaurant_id ON ai_logs(restaurant_id);
CREATE INDEX idx_ai_logs_created_at ON ai_logs(created_at DESC);

ALTER TABLE ai_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "AI logs are viewable by restaurant users"
  ON ai_logs
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
    OR
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND role = 'admin'
    )
  );

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  action VARCHAR(255) NOT NULL,
  table_name VARCHAR(100),
  record_id uuid,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Audit logs are viewable by admins only"
  ON audit_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users_profiles up
      WHERE up.id = auth.uid()::TEXT
      AND up.role IN ('admin', 'admin_master', 'owner')
      AND up.tenant_id = audit_logs.tenant_id
    )
  );

-- ============================================================================
-- 12. REPORTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  type VARCHAR(100) NOT NULL,
  period_start DATE,
  period_end DATE,
  data JSONB,
  generated_by TEXT REFERENCES users_profiles(id) ON DELETE SET NULL,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT reports_type_check CHECK (type IN ('daily', 'weekly', 'monthly', 'yearly', 'custom'))
);

CREATE INDEX idx_reports_tenant_id ON reports(tenant_id);
CREATE INDEX idx_reports_restaurant_id ON reports(restaurant_id);
CREATE INDEX idx_reports_type ON reports(type);
CREATE INDEX idx_reports_generated_at ON reports(generated_at DESC);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reports are viewable by restaurant users"
  ON reports
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT AND restaurant_id IS NOT NULL
    )
  );

-- ============================================================================
-- 13. SUBSCRIPTIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price_cents INT NOT NULL,
  billing_period VARCHAR(50) NOT NULL,
  max_restaurants INT,
  max_users INT,
  features JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT subscription_plans_billing_period_check CHECK (billing_period IN ('monthly', 'yearly')),
  CONSTRAINT subscription_plans_price_positive CHECK (price_cents >= 0)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE UNIQUE,
  plan_id uuid NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  billing_email VARCHAR(255),
  auto_renewal BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT subscriptions_status_check CHECK (status IN ('active', 'cancelled', 'expired', 'suspended')),
  CONSTRAINT subscriptions_end_after_start CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX idx_subscriptions_tenant_id ON subscriptions(tenant_id);
CREATE INDEX idx_subscriptions_plan_id ON subscriptions(plan_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_end_date ON subscriptions(end_date);

ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Subscription plans are viewable by all authenticated users"
  ON subscription_plans
  FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Subscriptions are viewable by admins of the tenant"
  ON subscriptions
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users_profiles WHERE users_profiles.id = auth.uid()::TEXT
    )
  );

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX idx_recipes_cost ON recipes(restaurant_id, cost);
CREATE INDEX idx_ingredients_minimum_stock ON ingredients(current_stock, minimum_stock);
CREATE INDEX idx_stock_movements_type ON stock_movements(type);
CREATE INDEX idx_purchases_status_and_date ON purchases(restaurant_id, status, created_at DESC);
CREATE INDEX idx_employees_role ON employees(restaurant_id, role);
CREATE INDEX idx_financial_by_date_and_type ON financial_transactions(restaurant_id, transaction_date DESC, type);

-- ============================================================================
-- TRIGGER FUNCTIONS
-- ============================================================================

-- Update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER restaurants_updated_at BEFORE UPDATE ON restaurants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER recipes_updated_at BEFORE UPDATE ON recipes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER ingredients_updated_at BEFORE UPDATE ON ingredients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER purchases_updated_at BEFORE UPDATE ON purchases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER price_simulations_updated_at BEFORE UPDATE ON price_simulations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER employees_updated_at BEFORE UPDATE ON employees
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER users_profiles_updated_at BEFORE UPDATE ON users_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- END OF MIGRATIONS
-- ============================================================================

COMMENT ON TABLE tenants IS 'Tenants/Organizations';
COMMENT ON TABLE restaurants IS 'Restaurants per tenant';
COMMENT ON TABLE users_profiles IS 'User profiles with roles';
COMMENT ON TABLE ingredients IS 'Ingredients inventory';
COMMENT ON TABLE recipes IS 'Recipe specifications';
COMMENT ON TABLE recipe_ingredients IS 'Junction table for recipes and ingredients';
COMMENT ON TABLE stock_batches IS 'Stock batch tracking with expiry';
COMMENT ON TABLE stock_movements IS 'Stock movement history';
COMMENT ON TABLE suppliers IS 'Supplier master data';
COMMENT ON TABLE purchases IS 'Purchase orders';
COMMENT ON TABLE purchase_items IS 'Purchase order items';
COMMENT ON TABLE price_simulations IS 'Pricing simulations for recipes';
COMMENT ON TABLE financial_transactions IS 'Financial transactions (income/expense)';
COMMENT ON TABLE employees IS 'Employee records';
COMMENT ON TABLE schedules IS 'Employee schedules';
COMMENT ON TABLE days_off IS 'Employee time off';
COMMENT ON TABLE ai_logs IS 'AI interaction logs';
COMMENT ON TABLE audit_logs IS 'Audit trail for compliance';
COMMENT ON TABLE reports IS 'Generated reports';
COMMENT ON TABLE subscription_plans IS 'Available subscription plans';
COMMENT ON TABLE subscriptions IS 'Active subscriptions';
