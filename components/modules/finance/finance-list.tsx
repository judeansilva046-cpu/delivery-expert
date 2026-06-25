'use client'

import React from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Trash2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'

interface FinanceListProps {
  transactions: any[]
  onRefresh: () => void
}

export function FinanceList({ transactions, onRefresh }: FinanceListProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isDeletingId, setIsDeletingId] = React.useState<string | null>(null)

  const handleDelete = async (transactionId: string) => {
    if (!confirm('Tem certeza? Esta ação não pode ser desfeita.')) return

    setIsDeletingId(transactionId)

    try {
      const { error } = await supabase
        .from('financial_transactions')
        .delete()
        .eq('id', transactionId)

      if (error) throw error

      toast({
        title: 'Sucesso',
        description: 'Transação deletada',
      })

      onRefresh()
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setIsDeletingId(null)
    }
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
        <p className="text-brand-gray">Nenhuma transação</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2 bg-brand-black/20 rounded-lg">
          <div className="col-span-2">Data</div>
          <div className="col-span-4">Descrição</div>
          <div className="col-span-2">Tipo</div>
          <div className="col-span-3 text-right">Valor</div>
          <div className="col-span-1 text-center">Ação</div>
        </div>

        <div className="mt-2 space-y-2">
          {transactions.map((tx: any) => (
            <div
              key={tx.id}
              className="grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg bg-brand-black/30 border border-brand-purple/10 hover:border-brand-purple/20 transition-all"
            >
              <div className="col-span-2">
                <p className="text-brand-white text-sm">
                  {formatDate(tx.transaction_date)}
                </p>
              </div>

              <div className="col-span-4">
                <p className="text-brand-white text-sm font-medium">
                  {tx.description || 'Sem descrição'}
                </p>
                {tx.category && (
                  <p className="text-brand-gray text-xs">{tx.category}</p>
                )}
              </div>

              <div className="col-span-2">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  tx.type === 'income'
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {tx.type === 'income' ? 'Receita' : 'Despesa'}
                </span>
              </div>

              <div className="col-span-3 text-right">
                <p className={`text-lg font-semibold ${
                  tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount || 0)}
                </p>
              </div>

              <div className="col-span-1 flex justify-center">
                <Button
                  onClick={() => handleDelete(tx.id)}
                  disabled={isDeletingId === tx.id}
                  variant="outline"
                  size="icon"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2">
        {transactions.map((tx: any) => (
          <div
            key={tx.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-4"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-brand-white font-medium">
                    {tx.description || 'Sem descrição'}
                  </p>
                  <p className="text-xs text-brand-gray mt-1">
                    {formatDate(tx.transaction_date)}
                  </p>
                </div>
                <Button
                  onClick={() => handleDelete(tx.id)}
                  disabled={isDeletingId === tx.id}
                  variant="outline"
                  size="icon"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-brand-gray text-xs mb-1">Tipo</p>
                  <span className={`px-2 py-1 rounded text-xs font-semibold inline-block ${
                    tx.type === 'income'
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {tx.type === 'income' ? 'Receita' : 'Despesa'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Valor</p>
                  <p className={`text-lg font-bold ${
                    tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount || 0)}
                  </p>
                </div>
              </div>

              {tx.category && (
                <p className="text-xs text-brand-gray">
                  Categoria: {tx.category}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
