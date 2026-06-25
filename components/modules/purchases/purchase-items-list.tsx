'use client'

import React from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Trash2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PurchaseItemsListProps {
  items: any[]
  onRefresh: () => void
  purchaseId: string
}

export function PurchaseItemsList({
  items,
  onRefresh,
  purchaseId,
}: PurchaseItemsListProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null)

  const handleDelete = async (itemId: string) => {
    setIsDeleting(itemId)

    try {
      const { error } = await supabase
        .from('purchase_items')
        .delete()
        .eq('id', itemId)

      if (error) throw error

      toast({
        title: 'Item removido',
        description: 'O item foi removido do pedido',
      })

      onRefresh()
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(null)
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
        <p className="text-brand-gray">Nenhum item adicionado</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2 bg-brand-black/20 rounded-lg">
          <div className="col-span-4">Ingrediente</div>
          <div className="col-span-2 text-right">Quantidade</div>
          <div className="col-span-2 text-right">Unitário</div>
          <div className="col-span-2 text-right">Subtotal</div>
          <div className="col-span-1 text-center">Ação</div>
        </div>

        <div className="mt-2 space-y-2">
          {items.map((item: any) => (
            <div
              key={item.id}
              className="grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg bg-brand-black/30 border border-brand-purple/10 hover:border-brand-purple/20 transition-all"
            >
              <div className="col-span-4">
                <p className="text-brand-white font-medium">
                  {item.ingredients?.name || 'Ingrediente'}
                </p>
                <p className="text-xs text-brand-gray">
                  {item.ingredients?.unit || item.unit}
                </p>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-white">
                  {formatNumber(item.quantity)}
                </p>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-white">
                  {formatCurrency(item.unit_price || 0)}
                </p>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-purple font-semibold">
                  {formatCurrency(item.subtotal || 0)}
                </p>
              </div>

              <div className="col-span-1 flex justify-center">
                <Button
                  onClick={() => handleDelete(item.id)}
                  disabled={isDeleting === item.id}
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
        {items.map((item: any) => (
          <div
            key={item.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-4"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-brand-white font-medium">
                    {item.ingredients?.name || 'Ingrediente'}
                  </p>
                  <p className="text-xs text-brand-gray">
                    {item.ingredients?.unit || item.unit}
                  </p>
                </div>
                <Button
                  onClick={() => handleDelete(item.id)}
                  disabled={isDeleting === item.id}
                  variant="outline"
                  size="icon"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <p className="text-brand-gray text-xs mb-1">Quantidade</p>
                  <p className="text-brand-white font-medium">
                    {formatNumber(item.quantity)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Unitário</p>
                  <p className="text-brand-white font-medium">
                    {formatCurrency(item.unit_price || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Subtotal</p>
                  <p className="text-brand-purple font-semibold">
                    {formatCurrency(item.subtotal || 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-4 mt-4">
        <div className="flex justify-between items-center">
          <p className="text-brand-white font-semibold">Total do Pedido</p>
          <p className="text-2xl font-bold text-brand-purple">
            {formatCurrency(
              items.reduce((sum: number, item: any) => sum + (item.subtotal || 0), 0)
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
