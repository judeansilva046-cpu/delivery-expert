'use client'

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserManagement } from '@/components/modules/admin/user-management'
import { AnalyticsDashboard } from '@/components/modules/admin/analytics-dashboard'
import { SystemConfig } from '@/components/modules/admin/system-config'
import { Loader2, Users, TrendingUp, Store, AlertCircle } from 'lucide-react'

type AdminTab = 'overview' | 'users' | 'analytics' | 'system'

export default function AdminPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')

  // Verify admin access
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['admin-profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('role')
        .eq('id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      // Total users
      const { count: totalUsers } = await supabase
        .from('users_profiles')
        .select('id', { count: 'exact' })

      // Total restaurants
      const { count: totalRestaurants } = await supabase
        .from('restaurants')
        .select('id', { count: 'exact' })

      // Active subscriptions
      const { count: activeSubscriptions } = await supabase
        .from('subscriptions')
        .select('id', { count: 'exact' })
        .eq('status', 'active')

      // Monthly revenue (sum of all subscription plans)
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('plan_id')
        .eq('status', 'active')

      let monthlyRevenue = 0
      if (subs) {
        monthlyRevenue = subs.length * 99 // Average estimate
      }

      return {
        totalUsers: totalUsers || 0,
        totalRestaurants: totalRestaurants || 0,
        activeSubscriptions: activeSubscriptions || 0,
        monthlyRevenue: monthlyRevenue,
      }
    },
  })

  // Access control
  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  if (profile?.role !== 'admin_master') {
    return (
      <div className="space-y-6">
        <Card className="bg-red-500/10 border-red-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-400 font-semibold">Acesso Negado</h3>
                <p className="text-red-300/70 text-sm mt-1">
                  Você não tem permissão para acessar o painel administrativo.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const tabs = [
    { id: 'overview' as const, label: 'Visão Geral' },
    { id: 'users' as const, label: 'Usuários' },
    { id: 'analytics' as const, label: 'Analítica' },
    { id: 'system' as const, label: 'Sistema' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-brand-white">Admin Master Panel</h1>
        <p className="text-brand-gray text-sm mt-1">Gerenciamento centralizado do sistema</p>
      </div>

      {/* Stats Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {statsLoading ? (
              <div className="col-span-full flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
              </div>
            ) : (
              <>
                <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-brand-gray text-sm">Total de Usuários</p>
                        <p className="text-3xl font-bold text-blue-400 mt-2">
                          {stats?.totalUsers || 0}
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-blue-400/50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-brand-gray text-sm">Restaurantes Ativos</p>
                        <p className="text-3xl font-bold text-green-400 mt-2">
                          {stats?.totalRestaurants || 0}
                        </p>
                      </div>
                      <Store className="w-8 h-8 text-green-400/50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-brand-gray text-sm">Assinaturas Ativas</p>
                        <p className="text-3xl font-bold text-purple-400 mt-2">
                          {stats?.activeSubscriptions || 0}
                        </p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-purple-400/50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-brand-gray text-sm">Receita Mensal Est.</p>
                        <p className="text-3xl font-bold text-yellow-400 mt-2">
                          R$ {(stats?.monthlyRevenue || 0).toLocaleString('pt-BR')}
                        </p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-yellow-400/50" />
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </>
      )}

      {/* Tabs Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            className={activeTab === tab.id ? 'btn-primary' : ''}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardContent className="pt-6">
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'analytics' && <AnalyticsDashboard />}
          {activeTab === 'system' && <SystemConfig />}
        </CardContent>
      </Card>
    </div>
  )
}
