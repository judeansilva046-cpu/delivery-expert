'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ReportsAnalytics } from '@/components/modules/reports/reports-analytics'
import { formatCurrency, formatPercentage } from '@/lib/utils'
import { Loader2, Download, BarChart3, TrendingUp, AlertCircle, Calendar } from 'lucide-react'

export default function ReportsPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [restaurantId, setRestaurantId] = React.useState<string>('')
  const [dateRange, setDateRange] = React.useState<'week' | 'month' | 'year'>('month')

  React.useEffect(() => {
    if (user?.user_metadata?.restaurant_id) {
      setRestaurantId(user.user_metadata.restaurant_id)
    }
  }, [user])

  // Fetch comprehensive data for reports
  const { data: reportData, isLoading } = useQuery({
    queryKey: ['reports', restaurantId, dateRange],
    queryFn: async () => {
      const now = new Date()
      let startDate = new Date()

      if (dateRange === 'week') startDate.setDate(now.getDate() - 7)
      else if (dateRange === 'month') startDate.setMonth(now.getMonth() - 1)
      else if (dateRange === 'year') startDate.setFullYear(now.getFullYear() - 1)

      // Fetch all data
      const [transactions, recipes, purchases, employees] = await Promise.all([
        supabase
          .from('financial_transactions')
          .select('*')
          .eq('restaurant_id', restaurantId)
          .gte('transaction_date', startDate.toISOString()),
        supabase.from('recipes').select('*').eq('restaurant_id', restaurantId),
        supabase.from('purchases').select('*').eq('restaurant_id', restaurantId),
        supabase.from('employees').select('*').eq('restaurant_id', restaurantId),
      ])

      const txData = transactions.data || []
      const recipeData = recipes.data || []
      const purchaseData = purchases.data || []
      const empData = employees.data || []

      const income = txData
        .filter((t: any) => t.type === 'income')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
      const expense = txData
        .filter((t: any) => t.type === 'expense')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)

      return {
        income,
        expense,
        profit: income - expense,
        cmv: income > 0 ? (expense / income) * 100 : 0,
        recipes: recipeData.length,
        avgRecipeCost: recipeData.length > 0 ? recipeData.reduce((s: number, r: any) => s + (r.cost || 0), 0) / recipeData.length : 0,
        purchases: purchaseData.length,
        totalPurchases: purchaseData.reduce((s: number, p: any) => s + (p.total_amount || 0), 0),
        employees: empData.length,
        activeEmployees: empData.filter((e: any) => e.status === 'active').length,
        totalSalaries: empData.reduce((s: number, e: any) => s + (e.salary || 0), 0),
      }
    },
    enabled: !!restaurantId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-white">Relatórios</h1>
          <p className="text-brand-gray text-sm mt-1">Análise completa do seu negócio</p>
        </div>
        <div className="flex gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white text-sm"
          >
            <option value="week">Últimos 7 dias</option>
            <option value="month">Últimos 30 dias</option>
            <option value="year">Últimos 12 meses</option>
          </select>
          <Button className="btn-primary gap-2">
            <Download className="w-4 h-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Receita</p>
            <p className="text-3xl font-bold text-green-400">{formatCurrency(reportData?.income || 0)}</p>
            <p className="text-xs text-brand-gray mt-2">Período selecionado</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Despesa</p>
            <p className="text-3xl font-bold text-red-400">{formatCurrency(reportData?.expense || 0)}</p>
            <p className="text-xs text-brand-gray mt-2">Período selecionado</p>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${reportData?.profit && reportData.profit > 0 ? 'from-blue-500/10 to-blue-600/10 border-blue-500/20' : 'from-orange-500/10 to-orange-600/10 border-orange-500/20'}`}>
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Lucro</p>
            <p className={`text-3xl font-bold ${reportData?.profit && reportData.profit > 0 ? 'text-blue-400' : 'text-orange-400'}`}>
              {formatCurrency(reportData?.profit || 0)}
            </p>
            <p className="text-xs text-brand-gray mt-2">{formatPercentage((reportData?.profit || 0) / (reportData?.income || 1) * 100)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">CMV %</p>
            <p className="text-3xl font-bold text-brand-purple">{formatPercentage(reportData?.cmv || 0)}</p>
            <p className="text-xs text-brand-gray mt-2">{reportData?.cmv && reportData.cmv <= 30 ? '✓ Dentro da meta' : '⚠ Acima da meta'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <ReportsAnalytics reportData={reportData} />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-brand-purple" />
              Receitas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-brand-white">{reportData?.recipes || 0}</p>
            <p className="text-xs text-brand-gray mt-1">Média de custo: {formatCurrency(reportData?.avgRecipeCost || 0)}</p>
          </CardContent>
        </Card>

        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-purple" />
              Compras
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-brand-white">{reportData?.purchases || 0}</p>
            <p className="text-xs text-brand-gray mt-1">Total: {formatCurrency(reportData?.totalPurchases || 0)}</p>
          </CardContent>
        </Card>

        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-purple" />
              Equipe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-brand-white">{reportData?.activeEmployees || 0}/{reportData?.employees || 0}</p>
            <p className="text-xs text-brand-gray mt-1">Folha: {formatCurrency(reportData?.totalSalaries || 0)}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
