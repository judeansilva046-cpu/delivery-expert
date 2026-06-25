'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardKPIs } from '@/components/modules/dashboard/dashboard-kpis'
import { DashboardCharts } from '@/components/modules/dashboard/dashboard-charts'
import { DashboardModuleStats } from '@/components/modules/dashboard/dashboard-module-stats'
import { LowStockAlert } from '@/components/modules/dashboard/low-stock-alert'
import { PendingPurchases } from '@/components/modules/dashboard/pending-purchases'
import { ExpiringProducts } from '@/components/modules/dashboard/expiring-products'
import { TrendingRecipes } from '@/components/modules/dashboard/trending-recipes'
import { Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function DashboardPage() {
  const { user } = useAuth()
  const supabase = createClient()

  // Fetch dashboard data
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  const { data: restaurant } = useQuery({
    queryKey: ['restaurant', profile?.restaurant_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', profile!.restaurant_id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!profile?.restaurant_id,
  })

  if (!profile || !restaurant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-brand-purple mx-auto mb-4" />
          <p className="text-brand-gray">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-brand-white mb-2">
          Bem-vindo, {profile.name}!
        </h1>
        <p className="text-brand-gray">
          {restaurant.name} • {formatDate(new Date())}
        </p>
      </div>

      {/* KPIs */}
      <DashboardKPIs restaurantId={profile.restaurant_id} />

      {/* Module Stats Integration */}
      <DashboardModuleStats restaurantId={profile.restaurant_id} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardCharts restaurantId={profile.restaurant_id} />
      </div>

      {/* Alerts & Pending */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <LowStockAlert restaurantId={profile.restaurant_id} />
        </div>
        <div className="lg:col-span-1">
          <PendingPurchases restaurantId={profile.restaurant_id} />
        </div>
        <div className="lg:col-span-1">
          <ExpiringProducts restaurantId={profile.restaurant_id} />
        </div>
      </div>

      {/* Trending Recipes */}
      <TrendingRecipes restaurantId={profile.restaurant_id} />
    </div>
  )
}
