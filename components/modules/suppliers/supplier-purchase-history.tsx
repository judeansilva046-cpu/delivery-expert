'use client'

import React from 'react'
import Link from 'next/link'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Eye, TrendingUp } from 'lucide-react'

interface SupplierPurchaseHistoryProps {
  purchases: any[]
}

export function SupplierPurchaseHistory({ purchases }: SupplierPurchaseHistoryProps) {
  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400',
      confirmed: 'bg-blue-500/20 border-blue-500/30 text-blue-400',
      received: 'bg-green-500/20 border-green-500/30 text-green-400',
      cancelled: 'bg-red-500/20 border-red-500/30 text-red-400',
    }

    const labels: Record<string, string> = {
      pending: 'Pendente',
      confirmed: 'Confirmado',
      received: 'Recebido',
      cancelled: 'Cancelado',
    }

    return (
      <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${styles[status] || styles.pending}`}>
        {labels[status] || 'Desconhecido'}
      </span>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2 bg-brand-black/20 rounded-lg">
          <div className="col-span-2">Data</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Itens</div>
          <div className="col-span-3 text-right">Total</div>
          <div className="col-span-1 text-center">Ação</div>
        </div>

        <div className="mt-2 space-y-2">
          {purchases.map((purchase: any) => (
            <div
              key={purchase.id}
              className="grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg bg-brand-black/30 border border-brand-purple/10 hover:border-brand-purple/20 transition-all"
            >
              <div className="col-span-2">
                <p className="text-brand-white text-sm">
                  {formatDate(purchase.created_at)}
                </p>
              </div>

              <div className="col-span-2">
                {getStatusBadge(purchase.status)}
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-white text-sm">
                  {purchase.purchase_items?.[0]?.count || 0} itens
                </p>
              </div>

              <div className="col-span-3 text-right">
                <p className="text-brand-purple font-semibold">
                  {formatCurrency(purchase.total_amount || 0)}
                </p>
              </div>

              <div className="col-span-1 flex justify-center">
                <Link href={`/dashboard/purchases/${purchase.id}`}>
                  <Button
                    variant="outline"
                    size="icon"
                    className="text-brand-purple hover:text-brand-purple/80"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2">
        {purchases.map((purchase: any) => (
          <div
            key={purchase.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-4"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-brand-gray text-xs mb-1">Data do Pedido</p>
                  <p className="text-brand-white font-medium text-sm">
                    {formatDate(purchase.created_at)}
                  </p>
                </div>
                <Link href={`/dashboard/purchases/${purchase.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    Ver
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-brand-gray text-xs mb-1">Status</p>
                  {getStatusBadge(purchase.status)}
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Itens</p>
                  <p className="text-brand-white font-medium">
                    {purchase.purchase_items?.[0]?.count || 0}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-brand-purple/10">
                <p className="text-brand-gray text-xs mb-1">Total</p>
                <p className="text-brand-purple font-bold text-lg">
                  {formatCurrency(purchase.total_amount || 0)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-4 mt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-purple" />
            <p className="text-brand-white font-semibold">Total de Compras</p>
          </div>
          <p className="text-2xl font-bold text-brand-purple">
            {formatCurrency(
              purchases.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0)
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
