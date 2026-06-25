'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Ingredient } from '@/types'
import { formatCurrency } from '@/lib/utils'
import { Edit2, Eye, Trash2, AlertCircle, TrendingDown } from 'lucide-react'
import Link from 'next/link'

interface InventoryListProps {
  ingredients: Ingredient[]
  onEdit: (ingredient: Ingredient) => void
  onRefresh: () => void
}

export function InventoryList({
  ingredients,
  onEdit,
  onRefresh,
}: InventoryListProps) {
  const getStockStatus = (current: number, minimum: number) => {
    if (current <= 0) return 'empty'
    if (current <= minimum) return 'low'
    if (current <= minimum * 1.5) return 'warning'
    return 'ok'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'empty':
        return 'from-red-600/20 to-red-700/20 border-red-500/30'
      case 'low':
        return 'from-red-500/10 to-red-600/10 border-red-500/20'
      case 'warning':
        return 'from-yellow-500/10 to-yellow-600/10 border-yellow-500/20'
      default:
        return 'from-green-500/10 to-green-600/10 border-green-500/20'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'empty':
        return {
          label: 'Sem Estoque',
          color: 'bg-red-600 text-white',
        }
      case 'low':
        return {
          label: 'Estoque Baixo',
          color: 'bg-red-500 text-white',
        }
      case 'warning':
        return {
          label: 'Atenção',
          color: 'bg-yellow-500 text-white',
        }
      default:
        return {
          label: 'OK',
          color: 'bg-green-500 text-white',
        }
    }
  }

  return (
    <div className="space-y-4">
      {/* Grid view for desktop */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        {ingredients.map((ingredient) => {
          const status = getStockStatus(
            ingredient.current_stock,
            ingredient.minimum_stock
          )
          const statusBadge = getStatusBadge(status)
          const itemValue =
            ingredient.current_stock * (ingredient.cost_per_unit || 0)
          const percentageOfMinimum =
            (ingredient.current_stock / (ingredient.minimum_stock || 1)) * 100

          return (
            <Card
              key={ingredient.id}
              className={`bg-gradient-to-br ${getStatusColor(status)} transition-all group hover:shadow-lg`}
            >
              <CardContent className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-brand-white">
                      {ingredient.name}
                    </h3>
                    <p className="text-sm text-brand-gray">{ingredient.unit}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.color}`}>
                    {statusBadge.label}
                  </div>
                </div>

                {/* Stock Stats */}
                <div className="bg-black/30 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-brand-gray">Estoque Atual</span>
                    <span className="text-brand-white font-semibold">
                      {ingredient.current_stock} {ingredient.unit}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-brand-gray">Mínimo</span>
                    <span className="text-brand-gray">
                      {ingredient.minimum_stock} {ingredient.unit}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-brand-black/50 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        percentageOfMinimum > 100
                          ? 'bg-green-500'
                          : percentageOfMinimum > 50
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{
                        width: `${Math.min(percentageOfMinimum, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/30 rounded-lg p-2">
                    <p className="text-xs text-brand-gray mb-1">Custo Unitário</p>
                    <p className="text-sm font-semibold text-brand-white">
                      {formatCurrency(ingredient.cost_per_unit || 0)}
                    </p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-2">
                    <p className="text-xs text-brand-gray mb-1">Valor Total</p>
                    <p className="text-sm font-semibold text-brand-purple">
                      {formatCurrency(itemValue)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Link
                    href={`/dashboard/inventory/${ingredient.id}`}
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full gap-2 text-xs">
                      <Eye className="w-4 h-4" />
                      Movimentações
                    </Button>
                  </Link>

                  <Button
                    onClick={() => onEdit(ingredient)}
                    variant="outline"
                    size="icon"
                    className="gap-2"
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
        {ingredients.map((ingredient) => {
          const status = getStockStatus(
            ingredient.current_stock,
            ingredient.minimum_stock
          )
          const statusBadge = getStatusBadge(status)

          return (
            <Card
              key={ingredient.id}
              className={`bg-gradient-to-br ${getStatusColor(status)} border`}
            >
              <CardContent className="py-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-brand-white">
                        {ingredient.name}
                      </p>
                      <p className="text-xs text-brand-gray">{ingredient.unit}</p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-semibold ${statusBadge.color}`}
                    >
                      {statusBadge.label}
                    </div>
                  </div>

                  <div className="flex gap-2 justify-between text-xs">
                    <span className="text-brand-gray">
                      Atual: {ingredient.current_stock}
                    </span>
                    <span className="text-brand-gray">
                      Mín: {ingredient.minimum_stock}
                    </span>
                    <span className="text-brand-white font-semibold">
                      {formatCurrency(ingredient.cost_per_unit || 0)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/dashboard/inventory/${ingredient.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-xs">
                        Ver
                      </Button>
                    </Link>
                    <Button
                      onClick={() => onEdit(ingredient)}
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
