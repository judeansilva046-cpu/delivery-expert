'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatPercentage, formatNumber } from '@/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Percent,
  ShoppingCart,
  AlertTriangle,
  Package,
  Clock,
} from 'lucide-react'
import { Loader2 } from 'lucide-react'

interface DashboardKPIsProps {
  restaurantId: string
}

export function DashboardKPIs({ restaurantId }: DashboardKPIsProps) {
  const supabase = createClient()

  // Fetch financial transactions for today
  const { data: todayRevenue, isLoading: revenuLoading } = useQuery({
    queryKey: ['today-revenue', restaurantId],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]

      const { data, error } = await supabase
        .from('financial_transactions')
        .select('amount')
        .eq('restaurant_id', restaurantId)
        .eq('type', 'income')
        .eq('transaction_date', today)

      if (error) throw error

      return data.reduce((sum, tx) => sum + (tx.amount || 0), 0)
    },
  })

  // Fetch estimated profit
  const { data: estimatedProfit } = useQuery({
    queryKey: ['estimated-profit', restaurantId],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0]

      const { data: income, error: incomeError } = await supabase
        .from('financial_transactions')
        .select('amount')
        .eq('restaurant_id', restaurantId)
        .eq('type', 'income')
        .eq('transaction_date', today)

      const { data: expense, error: expenseError } = await supabase
        .from('financial_transactions')
        .select('amount')
        .eq('restaurant_id', restaurantId)
        .eq('type', 'expense')
        .eq('transaction_date', today)

      if (incomeError || expenseError) throw new Error('Error fetching data')

      const totalIncome = income.reduce((sum, tx) => sum + (tx.amount || 0), 0)
      const totalExpense = expense.reduce((sum, tx) => sum + (tx.amount || 0), 0)

      return totalIncome - totalExpense
    },
  })

  // Fetch CMV
  const { data: cmvData } = useQuery({
    queryKey: ['cmv', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('cost, cmv_percentage')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const avgCMV = data.length > 0
        ? data.reduce((sum, r) => sum + (r.cmv_percentage || 0), 0) / data.length
        : 0

      return avgCMV
    },
  })

  // Fetch low stock items
  const { data: lowStockCount } = useQuery({
    queryKey: ['low-stock', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .lte('current_stock', supabase.raw(`minimum_stock`))

      if (error) throw error
      return data.length
    },
  })

  // Fetch pending purchases
  const { data: pendingPurchases } = useQuery({
    queryKey: ['pending-purchases', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .neq('status', 'received')

      if (error) throw error
      return data.length
    },
  })

  const kpis = [
    {
      title: 'Faturamento Hoje',
      value: formatCurrency(todayRevenue || 0),
      change: '+12.5%',
      trend: 'up' as const,
      icon: DollarSign,
      color: 'from-green-500/10 to-green-600/10',
      loading: revenuLoading,
    },
    {
      title: 'Lucro Estimado',
      value: formatCurrency(estimatedProfit || 0),
      change: estimatedProfit && estimatedProfit > 0 ? '+' : '-',
      trend: estimatedProfit && estimatedProfit > 0 ? 'up' : 'down',
      icon: TrendingUp,
      color: 'from-blue-500/10 to-blue-600/10',
    },
    {
      title: 'CMV Médio',
      value: formatPercentage(cmvData || 0),
      change: 'Target: 30%',
      trend: (cmvData || 0) <= 30 ? 'up' : 'down',
      icon: Percent,
      color: 'from-purple-500/10 to-purple-600/10',
    },
    {
      title: 'Estoque Baixo',
      value: lowStockCount?.toString() || '0',
      change: 'itens',
      trend: lowStockCount && lowStockCount > 0 ? 'down' : 'up',
      icon: AlertTriangle,
      color: 'from-red-500/10 to-red-600/10',
    },
    {
      title: 'Compras Pendentes',
      value: pendingPurchases?.toString() || '0',
      change: 'pedidos',
      trend: 'neutral' as const,
      icon: ShoppingCart,
      color: 'from-yellow-500/10 to-yellow-600/10',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon
        const TrendIcon = kpi.trend === 'up' ? TrendingUp : TrendingDown

        return (
          <Card
            key={idx}
            className={`bg-gradient-to-br ${kpi.color} border-brand-purple/10 hover:border-brand-purple/30 transition-all`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-brand-gray">
                  {kpi.title}
                </CardTitle>
                <Icon className="w-4 h-4 text-brand-purple" />
              </div>
            </CardHeader>
            <CardContent>
              {kpi.loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-brand-purple" />
              ) : (
                <>
                  <p className="text-2xl font-bold text-brand-white">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <TrendIcon className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-brand-gray">{kpi.change}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
