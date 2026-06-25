'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Edit2, Eye, Trash2, TrendingUp, Clock, CheckCircle, X } from 'lucide-react'
import Link from 'next/link'

interface PurchasesListProps {
  purchases: any[]
  onEdit: (purchase: any) => void
  onRefresh: () => void
}

export function PurchasesList({
  purchases,
  onEdit,
  onRefresh,
}: PurchasesListProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          label: 'Pendente',
          color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
          icon: Clock,
        }
      case 'confirmed':
        return {
          label: 'Confirmado',
          color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
          icon: TrendingUp,
        }
      case 'received':
        return {
          label: 'Recebido',
          color: 'bg-green-500/20 text-green-400 border-green-500/30',
          icon: CheckCircle,
        }
      case 'cancelled':
        return {
          label: 'Cancelado',
          color: 'bg-red-500/20 text-red-400 border-red-500/30',
          icon: X,
        }
      default:
        return {
          label: 'Desconhecido',
          color: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
          icon: Clock,
        }
    }
  }

  return (
    <div className="space-y-4">
      {/* Grid view for desktop */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        {purchases.map((purchase) => {
          const status = getStatusBadge(purchase.status)
          const StatusIcon = status.icon

          return (
            <Card
              key={purchase.id}
              className="bg-gradient-to-br from-brand-black/50 to-brand-black/30 border-brand-purple/10 hover:border-brand-purple/30 transition-all"
            >
              <CardContent className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-brand-white">
                      {purchase.suppliers?.name || 'Fornecedor'}
                    </h3>
                    <p className="text-xs text-brand-gray mt-1">
                      Pedido #{purchase.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${status.color}`}>
                    <StatusIcon className="w-3 h-3" />
                    {status.label}
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-brand-purple/10 rounded-lg p-3">
                    <p className="text-xs text-brand-gray mb-1">Data do Pedido</p>
                    <p className="text-sm font-semibold text-brand-white">
                      {formatDate(purchase.created_at)}
                    </p>
                  </div>

                  <div className="bg-blue-500/10 rounded-lg p-3">
                    <p className="text-xs text-brand-gray mb-1">Valor Total</p>
                    <p className="text-sm font-semibold text-brand-white">
                      {formatCurrency(purchase.total_amount)}
                    </p>
                  </div>
                </div>

                {/* Contact Info */}
                {purchase.suppliers && (
                  <div className="bg-brand-black/30 rounded-lg p-3 text-sm space-y-1">
                    {purchase.suppliers.email && (
                      <p className="text-brand-gray">
                        📧 {purchase.suppliers.email}
                      </p>
                    )}
                    {purchase.suppliers.phone && (
                      <p className="text-brand-gray">
                        📱 {purchase.suppliers.phone}
                      </p>
                    )}
                  </div>
                )}

                {/* Notes */}
                {purchase.notes && (
                  <p className="text-sm text-brand-gray line-clamp-2">
                    {purchase.notes}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4">
                  <Link
                    href={`/dashboard/purchases/${purchase.id}`}
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full gap-2">
                      <Eye className="w-4 h-4" />
                      Detalhes
                    </Button>
                  </Link>

                  <Button
                    onClick={() => onEdit(purchase)}
                    variant="outline"
                    className="gap-2"
                    size="icon"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Table view for mobile */}
      <div className="md:hidden space-y-2">
        {purchases.map((purchase) => {
          const status = getStatusBadge(purchase.status)
          const StatusIcon = status.icon

          return (
            <Card
              key={purchase.id}
              className="bg-brand-black/30 border-brand-purple/10"
            >
              <CardContent className="py-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-brand-white">
                        {purchase.suppliers?.name || 'Fornecedor'}
                      </p>
                      <p className="text-xs text-brand-gray">
                        {formatDate(purchase.created_at)}
                      </p>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-semibold border flex items-center gap-1 ${status.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </div>
                  </div>

                  <p className="text-sm font-bold text-brand-white">
                    {formatCurrency(purchase.total_amount)}
                  </p>

                  <div className="flex gap-2">
                    <Link href={`/dashboard/purchases/${purchase.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        Ver
                      </Button>
                    </Link>
                    <Button
                      onClick={() => onEdit(purchase)}
                      variant="outline"
                      size="sm"
                    >
                      Editar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
