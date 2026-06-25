'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StockMovementsList } from '@/components/modules/inventory/stock-movements-list'
import { StockBatchesList } from '@/components/modules/inventory/stock-batches-list'
import { AddMovementDialog } from '@/components/modules/inventory/add-movement-dialog'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import { ArrowLeft, Plus, Loader2, TrendingUp, TrendingDown, Package } from 'lucide-react'

export default function IngredientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const ingredientId = params.id as string
  const supabase = createClient()
  const [isAddingMovement, setIsAddingMovement] = React.useState(false)

  // Fetch ingredient
  const { data: ingredient, isLoading: ingredientLoading, refetch: refetchIngredient } = useQuery({
    queryKey: ['ingredient', ingredientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .eq('id', ingredientId)
        .single()

      if (error) throw error
      return data
    },
  })

  // Fetch stock movements
  const { data: movements = [], refetch: refetchMovements } = useQuery({
    queryKey: ['stock-movements', ingredientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_movements')
        .select('*')
        .eq('ingredient_id', ingredientId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
  })

  // Fetch stock batches
  const { data: batches = [] } = useQuery({
    queryKey: ['stock-batches', ingredientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stock_batches')
        .select('*')
        .eq('ingredient_id', ingredientId)
        .order('expiry_date')

      if (error) throw error
      return data || []
    },
  })

  const handleMovementAdded = () => {
    refetchMovements()
    refetchIngredient()
  }

  // Calculate stats
  const stats = React.useMemo(() => {
    const entries = movements
      .filter((m: any) => m.type === 'entry')
      .reduce((sum: number, m: any) => sum + (m.quantity || 0), 0)

    const exits = movements
      .filter((m: any) => m.type === 'exit')
      .reduce((sum: number, m: any) => sum + (m.quantity || 0), 0)

    const value = (ingredient?.current_stock || 0) * (ingredient?.cost_per_unit || 0)

    return { entries, exits, value }
  }, [movements, ingredient])

  if (ingredientLoading || !ingredient) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  const isLowStock = ingredient.current_stock <= ingredient.minimum_stock

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-brand-purple/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-brand-gray" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-brand-white">{ingredient.name}</h1>
            <p className="text-brand-gray text-sm">{ingredient.unit}</p>
          </div>
          {isLowStock && (
            <div className="ml-auto px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-400">
              ⚠️ Estoque Baixo
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Estoque Atual</p>
            <p className="text-3xl font-bold text-brand-white">
              {formatNumber(ingredient.current_stock)}
            </p>
            <p className="text-xs text-brand-gray mt-2">{ingredient.unit}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Mínimo</p>
                <p className="text-2xl font-bold text-green-400">
                  {formatNumber(ingredient.minimum_stock)}
                </p>
              </div>
              <Package className="w-5 h-5 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Custo Unitário</p>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(ingredient.cost_per_unit || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Valor Total em Estoque</p>
            <p className="text-2xl font-bold text-orange-400">
              {formatCurrency(stats.value)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Movement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Entradas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-400 mb-2">
              {formatNumber(stats.entries)}
            </p>
            <p className="text-sm text-brand-gray">{ingredient.unit}</p>
          </CardContent>
        </Card>

        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-400" />
              Saídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-400 mb-2">
              {formatNumber(stats.exits)}
            </p>
            <p className="text-sm text-brand-gray">{ingredient.unit}</p>
          </CardContent>
        </Card>
      </div>

      {/* Stock Batches */}
      {batches.length > 0 && (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white">Lotes e Validade</CardTitle>
          </CardHeader>
          <CardContent>
            <StockBatchesList batches={batches} unit={ingredient.unit} />
          </CardContent>
        </Card>
      )}

      {/* Stock Movements */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-brand-white">Histórico de Movimentações</CardTitle>
          <Button
            onClick={() => setIsAddingMovement(true)}
            className="btn-primary gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Adicionar Movimentação
          </Button>
        </CardHeader>
        <CardContent>
          <StockMovementsList
            movements={movements}
            unit={ingredient.unit}
            onRefresh={refetchMovements}
            ingredientId={ingredientId}
          />
        </CardContent>
      </Card>

      {/* Add Movement Dialog */}
      <AddMovementDialog
        open={isAddingMovement}
        onOpenChange={setIsAddingMovement}
        ingredientId={ingredientId}
        currentStock={ingredient.current_stock}
        unit={ingredient.unit}
        onSuccess={handleMovementAdded}
      />
    </div>
  )
}
