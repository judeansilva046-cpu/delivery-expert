'use client'

import React from 'react'
import { formatDate, formatNumber } from '@/lib/utils'
import { AlertTriangle, Calendar, Package } from 'lucide-react'

interface StockBatchesListProps {
  batches: any[]
  unit: string
}

export function StockBatchesList({ batches, unit }: StockBatchesListProps) {
  const today = new Date()
  const tenDaysFromNow = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000)

  const getBatchStatus = (expiryDate: string | null) => {
    if (!expiryDate) return 'ok'

    const expiry = new Date(expiryDate)

    if (expiry < today) return 'expired'
    if (expiry <= tenDaysFromNow) return 'expiring'
    return 'ok'
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'expired':
        return {
          label: 'Vencido',
          color: 'bg-red-600 text-white',
          bg: 'bg-red-500/10 border-red-500/20',
        }
      case 'expiring':
        return {
          label: 'Próximo Vencimento',
          color: 'bg-yellow-500 text-white',
          bg: 'bg-yellow-500/10 border-yellow-500/20',
        }
      default:
        return {
          label: 'OK',
          color: 'bg-green-500 text-white',
          bg: 'bg-green-500/10 border-green-500/20',
        }
    }
  }

  if (batches.length === 0) {
    return (
      <div className="text-center py-8">
        <Package className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
        <p className="text-brand-gray">Nenhum lote registrado</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2 bg-brand-black/20 rounded-lg">
          <div className="col-span-3">Número do Lote</div>
          <div className="col-span-2 text-center">Quantidade</div>
          <div className="col-span-3">Validade</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2 text-right">Recebido</div>
        </div>

        <div className="mt-2 space-y-2">
          {batches.map((batch: any) => {
            const status = getBatchStatus(batch.expiry_date)
            const badge = getStatusBadge(status)

            return (
              <div
                key={batch.id}
                className={`grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg border ${badge.bg}`}
              >
                <div className="col-span-3">
                  <p className="text-brand-white font-semibold">
                    {batch.batch_number || 'Sem número'}
                  </p>
                </div>

                <div className="col-span-2 text-center">
                  <p className="text-brand-white">
                    {formatNumber(batch.quantity)} {unit}
                  </p>
                </div>

                <div className="col-span-3">
                  {batch.expiry_date ? (
                    <p className="text-brand-white flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {formatDate(batch.expiry_date)}
                    </p>
                  ) : (
                    <p className="text-brand-gray">Sem validade</p>
                  )}
                </div>

                <div className="col-span-2">
                  <div className={`px-2 py-1 rounded text-xs font-semibold w-fit ${badge.color}`}>
                    {badge.label}
                  </div>
                </div>

                <div className="col-span-2 text-right">
                  <p className="text-brand-gray text-sm">
                    {formatDate(batch.received_date)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2">
        {batches.map((batch: any) => {
          const status = getBatchStatus(batch.expiry_date)
          const badge = getStatusBadge(status)

          return (
            <div
              key={batch.id}
              className={`border rounded-lg p-4 ${badge.bg}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-brand-white font-semibold">
                    {batch.batch_number || 'Sem número'}
                  </p>
                  <p className="text-xs text-brand-gray">
                    Recebido em {formatDate(batch.received_date)}
                  </p>
                </div>
                <div className={`px-2 py-1 rounded text-xs font-semibold ${badge.color}`}>
                  {badge.label}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-brand-gray text-xs mb-1">Quantidade</p>
                  <p className="text-brand-white font-semibold">
                    {formatNumber(batch.quantity)} {unit}
                  </p>
                </div>
                <div>
                  <p className="text-brand-gray text-xs mb-1">Validade</p>
                  <p className="text-brand-white font-semibold">
                    {batch.expiry_date ? formatDate(batch.expiry_date) : 'Sem validade'}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alert for expired items */}
      {batches.some((b: any) => getBatchStatus(b.expiry_date) === 'expired') && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mt-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-300 text-sm font-semibold">
                ⚠️ Existem lotes vencidos
              </p>
              <p className="text-xs text-red-300/70 mt-1">
                Remova os itens vencidos do estoque imediatamente
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
