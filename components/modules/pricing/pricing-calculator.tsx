'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCurrency, calculateSuggestedPrice, calculateProfitMargin } from '@/lib/utils'
import { useState } from 'react'

interface PricingCalculatorProps {
  recipeName: string
  baseCost: number
  onPriceChange?: (price: number) => void
}

export function PricingCalculator({ recipeName, baseCost, onPriceChange }: PricingCalculatorProps) {
  const [packagingCost, setPackagingCost] = useState(0)
  const [deliveryTax, setDeliveryTax] = useState(0)
  const [taxes, setTaxes] = useState(0)
  const [desiredMargin, setDesiredMargin] = useState(30)

  const calculations = useMemo(() => {
    const totalCost = baseCost + packagingCost + deliveryTax + taxes
    const suggestedPrice = calculateSuggestedPrice(totalCost, desiredMargin)
    const profitMargin = calculateProfitMargin(totalCost, suggestedPrice)
    const estimatedProfit = suggestedPrice - totalCost

    return {
      totalCost,
      suggestedPrice,
      profitMargin,
      estimatedProfit,
    }
  }, [baseCost, packagingCost, deliveryTax, taxes, desiredMargin])

  const handlePriceChange = (newPrice: number) => {
    if (onPriceChange) {
      onPriceChange(newPrice)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">{recipeName}</CardTitle>
          <CardDescription>Calculadora de Precificação</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="base-cost">Custo Base (R$)</Label>
              <Input
                id="base-cost"
                type="number"
                value={baseCost.toFixed(2)}
                disabled
                className="bg-slate-800 text-slate-200"
              />
              <p className="text-xs text-slate-400">Do cálculo de ingredientes</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="packaging">Embalagem (R$)</Label>
              <Input
                id="packaging"
                type="number"
                value={packagingCost}
                onChange={(e) => setPackagingCost(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="bg-slate-800 text-slate-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="delivery">Taxa de Entrega (R$)</Label>
              <Input
                id="delivery"
                type="number"
                value={deliveryTax}
                onChange={(e) => setDeliveryTax(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="bg-slate-800 text-slate-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxes">Impostos (R$)</Label>
              <Input
                id="taxes"
                type="number"
                value={taxes}
                onChange={(e) => setTaxes(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="bg-slate-800 text-slate-200"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="margin">Margem Desejada (%)</Label>
              <div className="flex gap-2">
                <Input
                  id="margin"
                  type="range"
                  value={desiredMargin}
                  onChange={(e) => setDesiredMargin(parseFloat(e.target.value))}
                  min="0"
                  max="100"
                  step="1"
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={desiredMargin}
                  onChange={(e) => setDesiredMargin(parseFloat(e.target.value) || 0)}
                  min="0"
                  max="100"
                  step="1"
                  className="w-20 bg-slate-800 text-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="space-y-3 border-t border-slate-700 pt-6">
            <div className="flex justify-between">
              <span className="text-slate-400">Custo Total:</span>
              <span className="font-semibold text-slate-200">{formatCurrency(calculations.totalCost)}</span>
            </div>

            <div className="flex justify-between rounded-lg bg-gradient-to-r from-green-900 to-green-800 p-3">
              <span className="font-semibold text-green-100">Preço Sugerido:</span>
              <span className="text-xl font-bold text-green-100">
                {formatCurrency(calculations.suggestedPrice)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">Lucro Estimado:</span>
              <span className="font-semibold text-green-400">
                {formatCurrency(calculations.estimatedProfit)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">Margem Líquida:</span>
              <span className="font-semibold text-blue-400">
                {calculations.profitMargin.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => handlePriceChange(calculations.suggestedPrice)}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 py-2 font-semibold text-white hover:from-blue-500 hover:to-blue-400"
          >
            Aplicar Preço Sugerido
          </button>
        </CardContent>
      </Card>
    </div>
  )
}
