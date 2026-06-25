'use client'

import React from 'react'
import { formatDate, formatNumber } from '@/lib/utils'
import { TrendingUp, TrendingDown, AlertCircle, Undo2 } from 'lucide-react'

interface StockMovementsListProps {
  movements: any[]
  unit: string
  onRefresh: () => void
  ingredientId: string
}

export function StockMovementsList({
  movements,
  unit,
  onRefresh,
  ingredientId,
}: StockMovementsListProps) {
  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'entry':
        return <TrendingUp className="w-4 h-4 text-green-400" />
      case 'exit':
        return <TrendingDown className="w-4 h-4 text-red-400" />
      case 'adjustment':
        return <Undo2 className="w-4 h-4 text-blue-400" />
      case 'waste':
        return <AlertCircle className="w-4 h-4 text-orange-400" />
      default:
        return null
    }
  }

  const getMovementLabel = (type: string) => {
    switch (type) {
      case 'entry':
        return 'Entrada'
      case 'exit':
        return 'Saída'
      case 'adjustment':
        return 'Ajuste'
      case 'waste':
        return 'Desperdício'
      default:
        return 'Movimentação'
    }
  }

  const getMovementColor = (type: string) => {
    switch (type) {
      case 'entry':
        return 'bg-green-500/10 border-green-500/20'
      case 'exit':
        return 'bg-red-500/10 border-red-500/20'
      case 'adjustment':
        return 'bg-blue-500/10 border-blue-500/20'
      case 'waste':
        return 'bg-orange-500/10 border-orange-500/20'
      default:
        return 'bg-brand-black/30 border-brand-purple/10'
    }
  }

  if (movements.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
        <p className="text-brand-gray">Nenhuma movimentação registrada</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2 bg-brand-black/20 rounded-lg">
          <div className="col-span-2">Data</div>
          <div className="col-span-2">Tipo</div>
          <div className="col-span-2 text-right">Quantidade</div>
          <div className="col-span-3">Notas</div>
          <div className="col-span-1 text-right">Usuário</div>
        </div>

        <div className="mt-2 space-y-2">
          {movements.map((movement: any) => (
            <div
              key={movement.id}
              className={`grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg border ${getMovementColor(movement.type)}`}
            >
              <div className="col-span-2">
                <p className="text-brand-white text-sm">
                  {formatDate(movement.created_at)}
                </p>
              </div>

              <div className="col-span-2">
                <div className="flex items-center gap-2">
                  {getMovementIcon(movement.type)}
                  <span className="text-brand-white text-sm">
                    {getMovementLabel(movement.type)}
                  </span>
                </div>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-white font-semibold">
                  {formatNumber(movement.quantity)} {movement.unit || unit}
                </p>
              </div>

              <div className="col-span-3">
                <p className="text-brand-gray text-sm truncate">
                  {movement.notes || '-'}
                </p>
              </div>

              <div className="col-span-1 text-right">
                <p className="text-brand-gray text-xs">
                  {movement.created_by ? '👤' : '-'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2">
        {movements.map((movement: any) => (
          <div
            key={movement.id}
            className={`border rounded-lg p-4 ${getMovementColor(movement.type)}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                {getMovementIcon(movement.type)}
                <div>
                  <p className="text-brand-white font-semibold">
                    {getMovementLabel(movement.type)}
                  </p>
                  <p className="text-xs text-brand-gray">
                    {formatDate(movement.created_at)}
                  </p>
                </div>
              </div>
              <p className="text-brand-white font-semibold">
                {formatNumber(movement.quantity)} {movement.unit || unit}
              </p>
            </div>

            {movement.notes && (
              <p className="text-sm text-brand-gray mb-2">{movement.notes}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
