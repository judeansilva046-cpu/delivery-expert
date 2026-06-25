# Delivery Expert - Usage Examples

Exemplos práticos de como usar as integrações implementadas.

---

## 1. OpenAI Integration Examples

### Exemplo 1: Otimizar Menu com Recomendações

```typescript
// components/dashboard/menu-optimizer.tsx
'use client'

import { useAI } from '@/hooks/useAI'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function MenuOptimizer() {
  const { generateMenu, data, loading, error } = useAI()
  
  // Fetch recipe data
  const { data: recipes } = useQuery({
    queryKey: ['recipes'],
    queryFn: async () => {
      const response = await fetch('/api/recipes')
      return response.json()
    }
  })

  const handleOptimize = async () => {
    if (!recipes) return

    // Prepare data for AI
    const topRecipes = recipes
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10)
      .map(r => ({
        id: r.id,
        name: r.name,
        cost: r.cost,
        margin: ((r.price - r.cost) / r.price) * 100,
        sales: r.sales
      }))

    const totalSales = recipes.reduce((sum, r) => sum + r.sales * r.price, 0)
    const avgOrderValue = totalSales / recipes.reduce((sum, r) => sum + r.sales, 0)

    // Call AI
    await generateMenu({
      topRecipes,
      totalSales,
      avgOrderValue
    })
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">Menu Optimizer</h2>
      
      <Button 
        onClick={handleOptimize} 
        disabled={loading}
        className="mb-4"
      >
        {loading ? 'Analyzing...' : 'Optimize Menu'}
      </Button>

      {error && (
        <div className="bg-red-100 p-3 rounded text-red-700">
          Error: {error.message}
        </div>
      )}

      {data && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Promoted Items:</h3>
            <ul className="list-disc pl-4">
              {data.promotedItems?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Bundles to Create:</h3>
            <ul className="list-disc pl-4">
              {data.bundles?.map((bundle, i) => (
                <li key={i}>{bundle}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Price Optimizations:</h3>
            {data.priceOptimizations?.map((opt, i) => (
              <div key={i} className="bg-blue-50 p-3 rounded">
                <p><strong>{opt.item}:</strong> ${opt.newPrice}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
```

### Exemplo 2: Prever Estoque com AI

```typescript
// components/dashboard/inventory-forecast.tsx
'use client'

import { useAI } from '@/hooks/useAI'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'

export function InventoryForecast() {
  const { forecastStock, data: forecast, loading } = useAI()
  
  // Fetch inventory data
  const { data: ingredients } = useQuery({
    queryKey: ['ingredients'],
    queryFn: async () => {
      const response = await fetch('/api/inventory/ingredients')
      return response.json()
    }
  })

  // Auto-forecast on component mount
  useEffect(() => {
    if (ingredients && ingredients.length > 0) {
      forecastStock({
        ingredients: ingredients.map(ing => ({
          name: ing.name,
          currentStock: ing.quantity,
          usage: ing.usage_history || [] // Last 30 days
        })),
        daysAhead: 7,
        historicalTrend: 'stable'
      })
    }
  }, [ingredients])

  if (loading) return <div>Forecasting inventory...</div>

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">Inventory Forecast</h2>
      
      <div className="space-y-3">
        {forecast?.map((item, i) => (
          <div 
            key={i} 
            className={`p-3 rounded border-l-4 ${
              item.riskLevel === 'high' ? 'border-red-500 bg-red-50' :
              item.riskLevel === 'medium' ? 'border-yellow-500 bg-yellow-50' :
              'border-green-500 bg-green-50'
            }`}
          >
            <div className="font-semibold">{item.name}</div>
            <div className="text-sm mt-2">
              <p>Recommended: {item.recommendedStock} units</p>
              <p>Reorder at: {item.reorderPoint} units</p>
              <p>Lead time: {item.leadTime} days</p>
              <p>Risk: {item.riskLevel.toUpperCase()}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
```

### Exemplo 3: Análise de Custos com IA

```typescript
// components/dashboard/cost-analyzer.tsx
'use client'

import { useAI } from '@/hooks/useAI'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function CostAnalyzer() {
  const { optimizeCosts, data: analysis, loading } = useAI()

  // Fetch financial data
  const { data: financials } = useQuery({
    queryKey: ['financials', 'monthly'],
    queryFn: async () => {
      const response = await fetch('/api/finance/monthly')
      return response.json()
    }
  })

  const handleAnalyze = async () => {
    if (!financials) return

    await optimizeCosts({
      expenses: [
        { category: 'Food Cost', amount: financials.foodCost },
        { category: 'Labor', amount: financials.labor },
        { category: 'Utilities', amount: financials.utilities },
        { category: 'Rent', amount: financials.rent },
        { category: 'Marketing', amount: financials.marketing }
      ],
      revenue: financials.revenue,
      targetMargin: 40,
      currentMargin: financials.margin
    })
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">Cost Optimization</h2>
      
      <Button onClick={handleAnalyze} disabled={loading} className="mb-4">
        {loading ? 'Analyzing...' : 'Analyze Costs'}
      </Button>

      {analysis && (
        <div className="space-y-6">
          {/* Opportunities */}
          <div>
            <h3 className="font-semibold text-lg mb-3">Top Opportunities:</h3>
            {analysis.opportunities?.map((opp, i) => (
              <div key={i} className="bg-blue-50 p-4 rounded mb-2">
                <p className="font-medium">{opp.opportunity}</p>
                <p className="text-green-600 font-semibold mt-1">
                  Potential Savings: R$ {opp.impact.toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Supplier Strategies */}
          <div>
            <h3 className="font-semibold text-lg mb-3">Supplier Strategies:</h3>
            <ul className="list-disc pl-4 space-y-1">
              {analysis.supplierStrategies?.map((strategy, i) => (
                <li key={i}>{strategy}</li>
              ))}
            </ul>
          </div>

          {/* Action Items */}
          <div>
            <h3 className="font-semibold text-lg mb-3">Action Items:</h3>
            {analysis.actionItems?.map((item, i) => (
              <div 
                key={i} 
                className={`p-3 rounded mb-2 ${
                  item.priority === 'high' ? 'bg-red-50 border-l-4 border-red-500' :
                  item.priority === 'medium' ? 'bg-yellow-50 border-l-4 border-yellow-500' :
                  'bg-gray-50 border-l-4 border-gray-500'
                }`}
              >
                <p className="font-medium">{item.action}</p>
                <p className="text-xs mt-1 text-gray-600">Priority: {item.priority.toUpperCase()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
```

---

## 2. Email Integration Examples

### Exemplo 1: Welcome Email ao Registrar

```typescript
// app/(auth)/signup/page.tsx
'use client'

import { useEmail } from '@/hooks/useEmail'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'
import { SignupForm } from '@/components/forms/signup-form'

export default function SignupPage() {
  const router = useRouter()
  const { sendWelcome, loading: emailLoading } = useEmail()
  const { toast } = useToast()

  const handleSignupSuccess = async (user: { email: string; name: string; restaurantName?: string }) => {
    try {
      // Send welcome email
      await sendWelcome({
        email: user.email,
        name: user.name,
        restaurantName: user.restaurantName
      })

      toast({
        title: 'Welcome!',
        description: 'Check your email for next steps'
      })

      // Redirect to dashboard
      router.push('/dashboard')
    } catch (error) {
      toast({
        title: 'Note',
        description: 'Account created but welcome email failed. Please contact support.'
      })
    }
  }

  return (
    <div>
      <h1>Create Account</h1>
      <SignupForm onSuccess={handleSignupSuccess} />
    </div>
  )
}
```

### Exemplo 2: Daily Digest Email

```typescript
// lib/services/daily-digest.ts
import { sendDailyDigest } from '@/lib/resend'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

/**
 * Send daily digest email to all restaurant owners
 * Should be called by a scheduled job (e.g., at 7 AM)
 */
export async function sendDailyDigests() {
  const supabase = await createClient()
  
  try {
    // Get all users with email notifications enabled
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, profile:profiles(full_name, restaurant_name)')
      .eq('notifications_enabled', true)

    if (usersError) throw usersError

    for (const user of users) {
      try {
        // Get today's metrics
        const { data: orders } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .gte('created_at', new Date().toDateString())

        const { data: inventory } = await supabase
          .from('inventory')
          .select('*')
          .eq('user_id', user.id)
          .eq('quantity', 0, { head: true }) // Low stock

        const dailyRevenue = orders?.reduce((sum, o) => sum + o.total, 0) || 0
        const topItem = orders?.[0]?.items?.[0]?.name || 'N/A'
        const lowStockItems = inventory?.map(i => i.name) || []

        // Send digest
        await sendDailyDigest({
          email: user.email,
          name: user.profile?.full_name,
          dailyRevenue,
          ordersCount: orders?.length || 0,
          topItem,
          lowStockItems
        })

        logger.info('Daily digest sent', { userId: user.id })
      } catch (error) {
        logger.error('Failed to send digest', { userId: user.id }, error as Error)
      }
    }
  } catch (error) {
    logger.error('Daily digest batch failed', {}, error as Error)
  }
}
```

### Exemplo 3: Sistema de Alertas

```typescript
// lib/services/alert-system.ts
import { sendAlertNotification } from '@/lib/resend'
import { createClient } from '@/lib/supabase/server'

/**
 * Check for low stock and send alerts
 */
export async function checkLowStockAlerts() {
  const supabase = await createClient()

  // Get ingredients with low stock
  const { data: lowStockItems } = await supabase
    .from('inventory')
    .select('user_id, users:users(email, profile:profiles(full_name)), name, quantity, reorder_point')
    .lt('quantity', 'reorder_point')

  for (const item of lowStockItems || []) {
    await sendAlertNotification({
      email: item.users.email,
      name: item.users.profile.full_name,
      alertType: 'low_stock',
      message: `${item.name} is running low (${item.quantity} units). Reorder point: ${item.reorder_point}`,
      actionUrl: '/dashboard/inventory',
      actionLabel: 'View Inventory'
    })
  }
}

/**
 * Check for expiring products and send alerts
 */
export async function checkExpiringProducts() {
  const supabase = await createClient()

  // Get products expiring in 2 days
  const twoWeeksFromNow = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)

  const { data: expiringProducts } = await supabase
    .from('inventory')
    .select('user_id, users:users(email, profile:profiles(full_name)), name, expiry_date')
    .lte('expiry_date', twoWeeksFromNow.toISOString())

  for (const product of expiringProducts || []) {
    await sendAlertNotification({
      email: product.users.email,
      name: product.users.profile.full_name,
      alertType: 'expiring_product',
      message: `${product.name} expires on ${new Date(product.expiry_date).toLocaleDateString()}`,
      actionUrl: '/dashboard/inventory',
      actionLabel: 'Take Action'
    })
  }
}
```

---

## 3. PWA Integration Examples

### Exemplo 1: Install Prompt Component

```typescript
// components/pwa/install-prompt.tsx
'use client'

import { usePWA } from '@/hooks/usePWA'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

export function InstallPrompt() {
  const { showInstallPrompt, installApp, dismissInstallPrompt } = usePWA()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(showInstallPrompt)
  }, [showInstallPrompt])

  if (!visible) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg max-w-sm">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold">Install Delivery Expert</h3>
          <p className="text-sm text-blue-100">
            Get the app on your home screen for quick access
          </p>
        </div>
        <button 
          onClick={() => {
            dismissInstallPrompt()
            setVisible(false)
          }}
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="flex gap-2">
        <Button 
          onClick={async () => {
            await installApp()
            setVisible(false)
          }}
          className="flex-1 bg-white text-blue-600 hover:bg-blue-50"
        >
          Install
        </Button>
        <Button 
          onClick={() => {
            dismissInstallPrompt()
            setVisible(false)
          }}
          className="flex-1 bg-blue-700 hover:bg-blue-800"
        >
          Later
        </Button>
      </div>
    </div>
  )
}
```

### Exemplo 2: Offline Mode Indicator

```typescript
// components/pwa/offline-indicator.tsx
'use client'

import { usePWA } from '@/hooks/usePWA'
import { AlertCircle, Wifi, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'

export function OfflineIndicator() {
  const { isOnline } = usePWA()
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Only show when going offline
    setShow(!isOnline)
  }, [isOnline])

  if (show && isOnline) {
    setTimeout(() => setShow(false), 3000)
  }

  return (
    <>
      {isOnline && show && (
        <div className="fixed top-4 right-4 bg-green-500 text-white p-3 rounded-lg flex items-center gap-2">
          <Wifi size={16} />
          You are back online
        </div>
      )}
      
      {!isOnline && (
        <div className="fixed top-4 right-4 bg-red-500 text-white p-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={16} />
          You are offline - Limited functionality
        </div>
      )}
    </>
  )
}
```

### Exemplo 3: Notifications Setup

```typescript
// components/settings/notification-settings.tsx
'use client'

import { usePWA } from '@/hooks/usePWA'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

export function NotificationSettings() {
  const { 
    notificationsEnabled, 
    enableNotifications, 
    disableNotifications 
  } = usePWA()
  const { toast } = useToast()

  const handleToggle = async () => {
    try {
      if (notificationsEnabled) {
        await disableNotifications()
        toast({ title: 'Notifications disabled' })
      } else {
        const enabled = await enableNotifications()
        if (enabled) {
          toast({ title: 'Notifications enabled' })
        } else {
          toast({ 
            title: 'Permission denied',
            description: 'Check your browser settings'
          })
        }
      }
    } catch (error) {
      toast({ 
        title: 'Error',
        description: 'Failed to update notification settings'
      })
    }
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Notifications</h3>
      
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Push Notifications</p>
          <p className="text-sm text-gray-600">
            Receive alerts about orders, inventory, and more
          </p>
        </div>
        
        <Button 
          onClick={handleToggle}
          variant={notificationsEnabled ? 'destructive' : 'default'}
        >
          {notificationsEnabled ? 'Disable' : 'Enable'}
        </Button>
      </div>

      {notificationsEnabled && (
        <div className="mt-4 p-3 bg-green-50 rounded text-sm text-green-700">
          Notifications are active. You'll receive alerts in real-time.
        </div>
      )}
    </Card>
  )
}
```

---

## 4. Exemplos de API Routes

### Exemplo: Enviar Notificação Push

```typescript
// app/api/notifications/send/route.ts
import { NextRequest, NextResponse } from 'next/server'
import webpush from 'web-push'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

webpush.setVapidDetails(
  'mailto:admin@deliveryexpert.app',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const { userId, title, body, data } = await request.json()

    const supabase = await createClient()

    // Get user's subscriptions
    const { data: subscriptions, error } = await supabase
      .from('push_subscriptions')
      .select('subscription')
      .eq('user_id', userId)

    if (error) throw error

    // Send to all subscriptions
    const results = await Promise.allSettled(
      subscriptions!.map(({ subscription }) =>
        webpush.sendNotification(
          subscription,
          JSON.stringify({
            title,
            body,
            icon: '/icon-192x192.png',
            badge: '/badge-72x72.png',
            tag: 'notification',
            data
          })
        )
      )
    )

    const successful = results.filter(r => r.status === 'fulfilled').length
    const failed = results.filter(r => r.status === 'rejected').length

    logger.info('Push notifications sent', { successful, failed, userId })

    return NextResponse.json({
      success: true,
      sent: successful,
      failed
    })
  } catch (error) {
    logger.error('Failed to send notifications', {}, error as Error)
    return NextResponse.json(
      { error: 'Failed to send notifications' },
      { status: 500 }
    )
  }
}
```

---

## 5. Scheduled Jobs

### Setup com Node-Cron

```typescript
// lib/scheduled-jobs.ts
import cron from 'node-cron'
import { sendDailyDigests } from './services/daily-digest'
import { checkLowStockAlerts, checkExpiringProducts } from './services/alert-system'
import { logger } from './logger'

export function initializeScheduledJobs() {
  // Daily digest at 7 AM
  cron.schedule('0 7 * * *', async () => {
    logger.info('Running daily digest job')
    try {
      await sendDailyDigests()
    } catch (error) {
      logger.error('Daily digest job failed', {}, error as Error)
    }
  })

  // Check low stock every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    logger.info('Running low stock check')
    try {
      await checkLowStockAlerts()
    } catch (error) {
      logger.error('Low stock check failed', {}, error as Error)
    }
  })

  // Check expiring products every 12 hours
  cron.schedule('0 */12 * * *', async () => {
    logger.info('Running expiring products check')
    try {
      await checkExpiringProducts()
    } catch (error) {
      logger.error('Expiring products check failed', {}, error as Error)
    }
  })

  logger.info('Scheduled jobs initialized')
}
```

---

## Conclusão

Estes exemplos cobrem os casos de uso mais comuns para as três integrações. Para casos mais complexos, consulte `docs/INTEGRATION_GUIDE.md`.

