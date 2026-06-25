// User & Auth Types
export type UserRole =
  | 'admin_master'
  | 'owner'
  | 'manager'
  | 'finance'
  | 'stock'
  | 'purchases'
  | 'hr'
  | 'operator'
  | 'viewer'

export interface UserProfile {
  id: string
  email: string
  name: string
  avatar_url?: string
  phone?: string
  role: UserRole
  tenant_id: string
  restaurant_id: string
  created_at: string
  updated_at: string
}

// Tenant & Restaurant
export interface Tenant {
  id: string
  name: string
  document?: string
  phone?: string
  email?: string
  created_at: string
  updated_at: string
}

export interface Restaurant {
  id: string
  tenant_id: string
  name: string
  logo_url?: string
  description?: string
  address?: string
  phone?: string
  email?: string
  created_at: string
  updated_at: string
}

// Recipes
export interface Recipe {
  id: string
  restaurant_id: string
  name: string
  description?: string
  category: string
  image_url?: string
  yield: number
  final_weight: number
  prep_time_minutes: number
  preparation_mode?: string
  cost: number
  cmv_percentage: number
  created_at: string
  updated_at: string
}

export interface RecipeIngredient {
  id: string
  recipe_id: string
  ingredient_id: string
  quantity: number
  unit: string
  cost_per_unit: number
}

// Ingredients & Stock
export interface Ingredient {
  id: string
  restaurant_id: string
  name: string
  unit: string
  current_stock: number
  minimum_stock: number
  supplier_id?: string
  cost_per_unit: number
  created_at: string
  updated_at: string
}

export interface StockMovement {
  id: string
  ingredient_id: string
  type: 'entry' | 'exit' | 'adjustment'
  quantity: number
  unit: string
  notes?: string
  created_at: string
  created_by: string
}

export interface StockBatch {
  id: string
  ingredient_id: string
  quantity: number
  cost_per_unit: number
  expiry_date?: string
  batch_number?: string
  supplier_id?: string
  received_date: string
}

// Suppliers
export interface Supplier {
  id: string
  restaurant_id: string
  name: string
  contact_name?: string
  phone?: string
  email?: string
  document?: string
  address?: string
  rating?: number
  notes?: string
  created_at: string
  updated_at: string
}

// Purchases
export interface Purchase {
  id: string
  restaurant_id: string
  supplier_id: string
  status: 'pending' | 'confirmed' | 'received' | 'cancelled'
  total_amount: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface PurchaseItem {
  id: string
  purchase_id: string
  ingredient_id: string
  quantity: number
  unit: string
  unit_price: number
  subtotal: number
}

// Pricing
export interface PriceSimulation {
  id: string
  recipe_id: string
  base_cost: number
  packaging_cost: number
  delivery_tax: number
  taxes: number
  desired_margin: number
  suggested_price: number
  estimated_profit: number
  created_at: string
}

// Financial
export interface FinancialTransaction {
  id: string
  restaurant_id: string
  type: 'income' | 'expense'
  category: string
  description: string
  amount: number
  cost_center?: string
  transaction_date: string
  created_at: string
}

// Team
export interface Employee {
  id: string
  restaurant_id: string
  name: string
  email?: string
  phone?: string
  role: string
  salary?: number
  hired_date?: string
  documents?: string[]
  notes?: string
  created_at: string
  updated_at: string
}

export interface Schedule {
  id: string
  employee_id: string
  date: string
  start_time: string
  end_time: string
}

export interface DayOff {
  id: string
  employee_id: string
  start_date: string
  end_date: string
  type: 'vacation' | 'sick' | 'other'
  reason?: string
}

// Dashboard KPIs
export interface DashboardKPIs {
  revenue_today: number
  estimated_profit: number
  cmv_percentage: number
  average_ticket: number
  low_stock_items: number
  pending_purchases: number
  expiring_products: number
}

// AI Logs
export interface AILog {
  id: string
  restaurant_id: string
  action: string
  input: string
  output?: string
  created_at: string
}

// Audit Logs
export interface AuditLog {
  id: string
  user_id: string
  tenant_id: string
  action: string
  table_name: string
  record_id: string
  changes?: Record<string, unknown>
  ip_address?: string
  created_at: string
}

// Subscription
export interface SubscriptionPlan {
  id: string
  name: string
  description?: string
  price: number
  billing_period: 'monthly' | 'yearly'
  max_restaurants: number
  max_users: number
  features: string[]
  created_at: string
}

export interface Subscription {
  id: string
  tenant_id: string
  plan_id: string
  status: 'active' | 'cancelled' | 'expired'
  start_date: string
  end_date?: string
  billing_email?: string
  created_at: string
  updated_at: string
}
