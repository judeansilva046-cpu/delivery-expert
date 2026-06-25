'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { BookOpen, Package, ShoppingCart, Building2, TrendingUp, AlertCircle } from 'lucide-react'

interface DashboardModuleStatsProps {
  restaurantId: string
}

export function DashboardModuleStats({ restaurantId }: DashboardModuleStatsProps) {
  const supabase = createClient()

  // Recipes Stats
  const { data: recipesStats } = useQuery({
    queryKey: ['recipes-stats', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('id, cost, cmv_percentage')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      return {
        total: data.length,
        avgCost: data.length > 0 ? data.reduce((sum: number, r: any) => sum + (r.cost || 0), 0) / data.length : 0,
        avgCMV: data.length > 0 ? data.reduce((sum: number, r: any) => sum + (r.cmv_percentage || 0), 0) / data.length : 0,
      }
    },
  })

  // Inventory Stats
  const { data: inventoryStats } = useQuery({
    queryKey: ['inventory-stats', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, current_stock, cost_per_unit')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const totalValue = data.reduce((sum: number, i: any) => sum + ((i.current_stock || 0) * (i.cost_per_unit || 0)), 0)

      return {
        total: data.length,
        totalValue,
        lowStock: data.filter((i: any) => i.current_stock <= 0).length,
      }
    },
  })

  // Suppliers Stats
  const { data: suppliersStats } = useQuery({
    queryKey: ['suppliers-stats', restaurantId],
    queryFn: async () => {
      const { data: suppliers, error: suppError } = await supabase
        .from('suppliers')
        .select('id, is_active')
        .eq('restaurant_id', restaurantId)

      const { data: purchases, error: purchError } = await supabase
        .from('purchases')
        .select('total_amount')
        .eq('restaurant_id', restaurantId)

      if (suppError || purchError) throw new Error('Error fetching data')

      const totalSpent = purchases.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0)
      const activeSuppliers = suppliers.filter((s: any) => s.is_active).length

      return {
        total: suppliers.length,
        active: activeSuppliers,
        totalSpent,
      }
    },
  })

  // Purchases Stats
  const { data: purchasesStats } = useQuery({
    queryKey: ['purchases-stats', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, status, total_amount')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      return {
        total: data.length,
        pending: data.filter((p: any) => p.status === 'pending').length,
        received: data.filter((p: any) => p.status === 'received').length,
        totalValue: data.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0),
      }
    },
  })

  return (
    <div className="space-y-6">
      {/* Module Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Recipes Card */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20 hover:border-blue-500/40 transition-all">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-brand-gray flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              Receitas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold text-blue-400">{recipesStats?.total || 0}</p>
            <div className="space-y-1 text-xs">
              <p className="text-brand-gray">Custo médio: <span className="text-brand-white font-medium">{formatCurrency(recipesStats?.avgCost || 0)}</span></p>
              <p className="text-brand-gray">CMV médio: <span className="text-brand-white font-medium">{formatNumber(recipesStats?.avgCMV || 0)}%</span></p>
            </div>
          </CardContent>
        </Card>

        {/* Inventory Card */}
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20 hover:border-green-500/40 transition-all">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-brand-gray flex items-center gap-2">
              <Package className="w-4 h-4 text-green-400" />
              Estoque
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold text-green-400">{formatCurrency(inventoryStats?.totalValue || 0)}</p>
            <div className="space-y-1 text-xs">
              <p className="text-brand-gray">Ingredientes: <span className="text-brand-white font-medium">{inventoryStats?.total || 0}</span></p>
              {inventoryStats?.lowStock ? (
                <p className="text-red-400 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {inventoryStats.lowStock} com estoque baixo
                </p>
              ) : (
                <p className="text-green-400">Tudo OK</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Suppliers Card */}
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20 hover:border-purple-500/40 transition-all">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-brand-gray flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-400" />
              Fornecedores
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold text-purple-400">{suppliersStats?.active || 0}/{suppliersStats?.total || 0}</p>
            <div className="space-y-1 text-xs">
              <p className="text-brand-gray">Total gasto: <span className="text-brand-white font-medium">{formatCurrency(suppliersStats?.totalSpent || 0)}</span></p>
              <p className="text-brand-gray">Fornecedores ativos</p>
            </div>
          </CardContent>
        </Card>

        {/* Purchases Card */}
        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20 hover:border-orange-500/40 transition-all">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-brand-gray flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-orange-400" />
              Compras
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-2xl font-bold text-orange-400">{formatCurrency(purchasesStats?.totalValue || 0)}</p>
            <div className="space-y-1 text-xs">
              <p className="text-brand-gray">Total de pedidos: <span className="text-brand-white font-medium">{purchasesStats?.total || 0}</span></p>
              <p className="text-yellow-400 font-medium">{purchasesStats?.pending || 0} pendentes</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Section */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-purple" />
            Análise de Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* CMV Analysis */}
            <div className="p-4 bg-brand-black/20 rounded-lg border border-brand-purple/10">
              <p className="text-sm text-brand-gray mb-2">CMV Médio vs Target</p>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-2xl font-bold text-brand-white">{formatNumber(recipesStats?.avgCMV || 0)}%</p>
                  <p className="text-xs text-brand-gray mt-1">Meta: 30%</p>
                </div>
                <div className={`text-sm font-semibold ${(recipesStats?.avgCMV || 0) <= 30 ? 'text-green-400' : 'text-red-400'}`}>
                  {(recipesStats?.avgCMV || 0) <= 30 ? '✓ OK' : '⚠ Acima'}
                </div>
              </div>
            </div>

            {/* Inventory Value */}
            <div className="p-4 bg-brand-black/20 rounded-lg border border-brand-purple/10">
              <p className="text-sm text-brand-gray mb-2">Valor em Estoque</p>
              <p className="text-2xl font-bold text-brand-white">{formatCurrency(inventoryStats?.totalValue || 0)}</p>
              <p className="text-xs text-brand-gray mt-1">{inventoryStats?.total || 0} ingredientes</p>
            </div>

            {/* Purchase Health */}
            <div className="p-4 bg-brand-black/20 rounded-lg border border-brand-purple/10">
              <p className="text-sm text-brand-gray mb-2">Saúde de Compras</p>
              <div className="space-y-1">
                <p className="text-brand-white"><span className="font-bold">{purchasesStats?.received || 0}</span> recebidas</p>
                <p className={`text-sm ${purchasesStats?.pending ? 'text-yellow-400' : 'text-green-400'}`}>
                  {purchasesStats?.pending || 0} pendentes
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
