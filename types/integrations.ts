/**
 * TypeScript Types for Integrations
 * Task #18, #28, #29
 */

// ============================================================================
// OpenAI Types
// ============================================================================

export interface Recipe {
  id: string
  name: string
  cost: number
  margin: number
  sales: number
}

export interface MenuRecommendationRequest {
  topRecipes: Recipe[]
  totalSales: number
  avgOrderValue: number
}

export interface MenuRecommendation {
  promotedItems: string[]
  removedItems: string[]
  bundles: string[]
  priceOptimizations: Array<{
    item: string
    newPrice: number
  }>
}

export interface Ingredient {
  name: string
  quantity: number
  unit: string
  cost: number
  usage?: number[]
  currentStock?: number
}

export interface InventoryForecastRequest {
  ingredients: Ingredient[]
  daysAhead: number
  historicalTrend: 'increasing' | 'decreasing' | 'stable'
}

export interface InventoryForecast {
  name: string
  recommendedStock: number
  reorderPoint: number
  leadTime: number
  riskLevel: 'low' | 'medium' | 'high'
}

export interface Expense {
  category: string
  amount: number
  items?: string[]
}

export interface CostOptimizationRequest {
  expenses: Expense[]
  revenue: number
  targetMargin: number
  currentMargin: number
}

export interface CostOptimization {
  opportunities: Array<{
    opportunity: string
    impact: number
  }>
  supplierStrategies: string[]
  wasteReduction: string[]
  operations: string[]
  actionItems: Array<{
    action: string
    priority: 'high' | 'medium' | 'low'
  }>
}

export interface RecipeForPricing {
  name: string
  cost: number
  currentPrice: number
  demand: 'high' | 'medium' | 'low'
}

export interface CompetitorPrice {
  name: string
  price: number
}

export interface PricingOptimizationRequest {
  recipes: RecipeForPricing[]
  competitorPrices?: CompetitorPrice[]
  targetMargin: number
}

export interface PriceRecommendation {
  name: string
  recommendedPrice: number
  justification: string
  expectedImpact: string
  timing: string
}

export interface RecipeAnalysisRequest {
  name: string
  ingredients: Ingredient[]
  servings: number
  currentPrice: number
}

export interface RecipeAnalysis {
  costPerServing: number
  marginAnalysis: {
    margin: number
    marginPercentage: number
  }
  costReductions: string[]
  nutrition: string
  portionOptimization: string
  priceRange: [number, number]
}

export interface AIRecommendation {
  id: string
  userId: string
  type: 'menu' | 'inventory' | 'pricing' | 'cost_optimization' | 'recipe'
  title: string
  description?: string
  data: Record<string, unknown>
  actionItems?: Array<{
    action: string
    priority: 'high' | 'medium' | 'low'
  }>
  generatedAt: Date
  expiresAt?: Date
  viewedAt?: Date
  createdAt: Date
  updatedAt: Date
}

// ============================================================================
// Email Types
// ============================================================================

export interface EmailParams {
  email: string
  name: string
}

export interface WelcomeEmailParams extends EmailParams {
  restaurantName?: string
}

export interface PasswordResetEmailParams extends EmailParams {
  resetLink: string
  expiresIn: number
}

export interface VerificationEmailParams extends EmailParams {
  verificationLink: string
}

export interface DailyDigestParams extends EmailParams {
  dailyRevenue: number
  ordersCount: number
  topItem: string
  lowStockItems: string[]
}

export type AlertType = 'low_stock' | 'expiring_product' | 'payment_failed' | 'system'

export interface AlertNotificationParams extends EmailParams {
  alertType: AlertType
  message: string
  actionUrl?: string
  actionLabel?: string
}

export interface EmailLog {
  id: string
  userId?: string
  recipientEmail: string
  subject: string
  emailType: 'welcome' | 'reset' | 'verification' | 'digest' | 'alert'
  messageId?: string
  status: 'pending' | 'sent' | 'failed' | 'bounced'
  errorMessage?: string
  sentAt?: Date
  createdAt: Date
  updatedAt: Date
}

// ============================================================================
// PWA Types
// ============================================================================

export interface PushSubscription {
  id: string
  userId: string
  subscription: PushSubscriptionJSON
  createdAt: Date
  updatedAt: Date
}

export interface PushSubscriptionJSON {
  endpoint: string
  auth: string
  p256dh: string
}

export interface PushNotificationPayload {
  title: string
  body?: string
  icon?: string
  badge?: string
  tag?: string
  requireInteraction?: boolean
  data?: Record<string, unknown>
}

export interface PWAUpdateStatus {
  status: 'up-to-date' | 'update-available' | 'error'
  timestamp: Date
}

export interface ServiceWorkerMessage {
  type: 'SKIP_WAITING' | 'CLEAR_CACHE' | 'CACHE_URLS'
  urls?: string[]
}

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// ============================================================================
// API Response Types
// ============================================================================

export interface APIResponse<T> {
  success: boolean
  data?: T
  error?: {
    message: string
    code?: string
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// ============================================================================
// Logging Types
// ============================================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  data?: unknown
  error?: string
  stack?: string
}

export interface PerformanceMetric {
  label: string
  duration: number
  data?: Record<string, unknown>
}

export interface APIMetric {
  method: string
  endpoint: string
  status: number
  duration: number
}
