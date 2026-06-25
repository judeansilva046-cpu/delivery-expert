'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InventoryList } from '@/components/modules/inventory/inventory-list'
import { IngredientDialog } from '@/components/modules/inventory/ingredient-dialog'
import { Plus, Package, AlertTriangle, Loader2, TrendingDown } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default function InventoryPage() {
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createClient()
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [selectedIngredient, setSelectedIngredient] = React.useState<any>(null)

  // Fetch user profile
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  // Fetch ingredients
  const { data: ingredients = [], isLoading, refetch } = useQuery({
    queryKey: ['ingredients', profile?.restaurant_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .eq('restaurant_id', profile!.restaurant_id)
        .order('name')

      if (error) throw error
      return data || []
    },
    enabled: !!profile?.restaurant_id,
  })

  // Calculate stats
  const stats = React.useMemo(() => {
    const total = ingredients.length
    const lowStock = ingredients.filter(
      (i: any) => i.current_stock <= i.minimum_stock
    ).length
    const totalValue = ingredients.reduce(
      (sum: number, i: any) => sum + (i.current_stock * (i.cost_per_unit || 0)),
      0
    )
    const averageCost =
      total > 0
        ? ingredients.reduce((sum: number, i: any) => sum + (i.cost_per_unit || 0), 0) /
          total
        : 0

    return { total, lowStock, totalValue, averageCost }
  }, [ingredients])

  const handleOpenDialog = (ingredient?: any) => {
    setSelectedIngredient(ingredient || null)
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedIngredient(null)
  }

  const handleSuccess = () => {
    refetch()
    handleCloseDialog()
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 text-brand-purple" />
            <h1 className="text-3xl font-bold text-brand-white">Estoque</h1>
          </div>
          <p className="text-brand-gray">
            Gerenciar ingredientes e movimentações de estoque
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="btn-primary gap-2 w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          Novo Ingrediente
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Ingredientes</p>
            <p className="text-3xl font-bold text-brand-white">{stats.total}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Estoque Baixo</p>
                <p className="text-3xl font-bold text-red-400">{stats.lowStock}</p>
              </div>
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Valor Total em Estoque</p>
            <p className="text-2xl font-bold text-green-400">
              {formatCurrency(stats.totalValue)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Custo Médio Unitário</p>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(stats.averageCost)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {stats.lowStock > 0 && (
        <Card className="bg-red-500/10 border-red-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-brand-white font-semibold">
                  ⚠️ {stats.lowStock} ingredientes com estoque baixo
                </p>
                <p className="text-sm text-brand-gray">
                  Verifique a lista abaixo e considere fazer pedidos de reposição
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
        </div>
      ) : ingredients.length === 0 ? (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardContent className="py-12">
            <div className="text-center">
              <Package className="w-12 h-12 text-brand-purple/30 mx-auto mb-4" />
              <p className="text-brand-gray mb-4">Nenhum ingrediente cadastrado</p>
              <Button
                onClick={() => handleOpenDialog()}
                className="btn-primary gap-2"
              >
                <Plus className="w-5 h-5" />
                Criar Primeiro Ingrediente
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <InventoryList
          ingredients={ingredients}
          onEdit={handleOpenDialog}
          onRefresh={refetch}
        />
      )}

      {/* Ingredient Dialog */}
      <IngredientDialog
        open={isDialogOpen}
        onOpenChange={handleCloseDialog}
        ingredient={selectedIngredient}
        onSuccess={handleSuccess}
        restaurantId={profile.restaurant_id}
      />
    </div>
  )
}
