'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FinanceList } from '@/components/modules/finance/finance-list'
import { TransactionDialog } from '@/components/modules/finance/transaction-dialog'
import { formatCurrency, formatPercentage } from '@/lib/utils'
import { Loader2, Plus, TrendingUp, TrendingDown, DollarSign, PieChart, AlertCircle } from 'lucide-react'

export default function FinancePage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [restaurantId, setRestaurantId] = React.useState<string>('')
  const [filterType, setFilterType] = React.useState<'all' | 'income' | 'expense'>('all')

  // Get restaurant ID
  React.useEffect(() => {
    if (user?.user_metadata?.restaurant_id) {
      setRestaurantId(user.user_metadata.restaurant_id)
    }
  }, [user])

  // Fetch transactions
  const { data: transactions = [], isLoading, refetch } = useQuery({
    queryKey: ['transactions', restaurantId, filterType],
    queryFn: async () => {
      let query = supabase
        .from('financial_transactions')
        .select('*')
        .eq('restaurant_id', restaurantId)

      if (filterType !== 'all') {
        query = query.eq('type', filterType)
      }

      const { data, error } = await query.order('transaction_date', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!restaurantId,
  })

  // Fetch financial summary
  const { data: summary } = useQuery({
    queryKey: ['finance-summary', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('financial_transactions')
        .select('type, amount')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const income = data
        .filter((t: any) => t.type === 'income')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)

      const expense = data
        .filter((t: any) => t.type === 'expense')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)

      const profit = income - expense
      const cmv = income > 0 ? (expense / income) * 100 : 0

      return {
        income,
        expense,
        profit,
        cmv,
        total: data.length,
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
          <h1 className="text-3xl font-bold text-brand-white">Financeiro</h1>
          <p className="text-brand-gray text-sm mt-1">Gerencie receitas e despesas</p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="btn-primary gap-2"
        >
          <Plus className="w-4 h-4" />
          Nova Transação
        </Button>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-brand-gray text-sm">Receita Total</p>
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-green-400">{formatCurrency(summary?.income || 0)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-brand-gray text-sm">Despesa Total</p>
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-red-400">{formatCurrency(summary?.expense || 0)}</p>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${summary?.profit && summary.profit > 0 ? 'from-blue-500/10 to-blue-600/10 border-blue-500/20' : 'from-orange-500/10 to-orange-600/10 border-orange-500/20'}`}>
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-2">Lucro/Prejuízo</p>
            <p className={`text-3xl font-bold ${summary?.profit && summary.profit > 0 ? 'text-blue-400' : 'text-orange-400'}`}>
              {formatCurrency(summary?.profit || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-2">CMV %</p>
            <p className="text-3xl font-bold text-brand-purple">{formatPercentage(summary?.cmv || 0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'income', 'expense'] as const).map((type) => (
          <Button
            key={type}
            onClick={() => setFilterType(type)}
            variant={filterType === type ? 'default' : 'outline'}
            className={filterType === type ? 'btn-primary' : ''}
          >
            {type === 'all' && 'Todas'}
            {type === 'income' && 'Receitas'}
            {type === 'expense' && 'Despesas'}
          </Button>
        ))}
      </div>

      {/* Transactions List */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-brand-purple" />
            Transações
          </CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
              <p className="text-brand-gray">Nenhuma transação encontrada</p>
              <p className="text-brand-gray/60 text-sm mt-1">Adicione sua primeira transação</p>
            </div>
          ) : (
            <FinanceList
              transactions={transactions}
              onRefresh={() => refetch()}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <TransactionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        restaurantId={restaurantId}
        onSuccess={() => {
          setIsDialogOpen(false)
          refetch()
        }}
      />
    </div>
  )
}
