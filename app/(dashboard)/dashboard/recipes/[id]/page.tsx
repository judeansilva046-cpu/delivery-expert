'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RecipeIngredientsList } from '@/components/modules/recipes/recipe-ingredients-list'
import { AddIngredientDialog } from '@/components/modules/recipes/add-ingredient-dialog'
import { formatCurrency, formatPercentage, formatDate } from '@/lib/utils'
import { ArrowLeft, Edit2, Loader2, Clock, Weight, Users } from 'lucide-react'

export default function RecipeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const recipeId = params.id as string
  const supabase = createClient()
  const [isAddingIngredient, setIsAddingIngredient] = React.useState(false)

  // Fetch recipe
  const { data: recipe, isLoading: recipeLoading, refetch: refetchRecipe } = useQuery({
    queryKey: ['recipe', recipeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', recipeId)
        .single()

      if (error) throw error
      return data
    },
  })

  // Fetch recipe ingredients
  const { data: recipeIngredients = [], refetch: refetchIngredients } = useQuery({
    queryKey: ['recipe-ingredients', recipeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipe_ingredients')
        .select('*, ingredients(*)')
        .eq('recipe_id', recipeId)

      if (error) throw error
      return data || []
    },
  })

  const handleIngredientAdded = () => {
    refetchIngredients()
    refetchRecipe()
  }

  if (recipeLoading || !recipe) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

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
            <h1 className="text-3xl font-bold text-brand-white">{recipe.name}</h1>
            {recipe.category && (
              <p className="text-brand-gray text-sm">{recipe.category}</p>
            )}
          </div>
        </div>
        <Button className="btn-primary gap-2">
          <Edit2 className="w-4 h-4" />
          Editar
        </Button>
      </div>

      {/* Description */}
      {recipe.description && (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardContent className="pt-6">
            <p className="text-brand-gray">{recipe.description}</p>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Custo Total</p>
                <p className="text-2xl font-bold text-brand-white">
                  {formatCurrency(recipe.cost)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-brand-purple/20 flex items-center justify-center">
                <span className="text-brand-purple font-semibold">₹</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">CMV</p>
                <p className="text-2xl font-bold text-brand-white">
                  {formatPercentage(recipe.cmv_percentage || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <span className="text-blue-400 font-semibold">%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Rendimento</p>
                <p className="text-2xl font-bold text-brand-white">
                  {recipe.yield}
                </p>
              </div>
              <Users className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-xs text-brand-gray mt-2">porções</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Preparo</p>
                <p className="text-2xl font-bold text-brand-white">
                  {recipe.prep_time_minutes || '-'}
                </p>
              </div>
              <Clock className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-xs text-brand-gray mt-2">minutos</p>
          </CardContent>
        </Card>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Specifications */}
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white">Especificações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recipe.final_weight && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Weight className="w-4 h-4 text-brand-purple" />
                  <span className="text-brand-gray">Peso Final</span>
                </div>
                <span className="text-brand-white font-semibold">
                  {recipe.final_weight}g
                </span>
              </div>
            )}

            {recipe.preparation_mode && (
              <div>
                <p className="text-brand-gray text-sm mb-2">Modo de Preparo</p>
                <p className="text-sm text-brand-white whitespace-pre-wrap">
                  {recipe.preparation_mode}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-brand-purple/10 text-xs text-brand-gray">
              <p>Criada em: {formatDate(recipe.created_at)}</p>
              <p>Atualizada em: {formatDate(recipe.updated_at)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Right: Cost Summary */}
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white">Resumo de Custo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-brand-gray">Total de Ingredientes</span>
                <span className="text-brand-white font-semibold">
                  {formatCurrency(recipe.cost)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-brand-gray">Custo por Porção</span>
                <span className="text-brand-white font-semibold">
                  {formatCurrency(recipe.cost / (recipe.yield || 1))}
                </span>
              </div>

              <div className="pt-2 border-t border-brand-purple/10 flex justify-between text-sm">
                <span className="text-brand-gray">CMV Médio</span>
                <span className="text-blue-400 font-semibold">
                  {formatPercentage(recipe.cmv_percentage || 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ingredients */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-brand-white">Ingredientes</CardTitle>
          <Button
            onClick={() => setIsAddingIngredient(true)}
            className="btn-primary gap-2 text-sm"
          >
            Adicionar Ingrediente
          </Button>
        </CardHeader>
        <CardContent>
          <RecipeIngredientsList
            ingredients={recipeIngredients}
            onRefresh={refetchIngredients}
            recipeId={recipeId}
          />
        </CardContent>
      </Card>

      {/* Add Ingredient Dialog */}
      <AddIngredientDialog
        open={isAddingIngredient}
        onOpenChange={setIsAddingIngredient}
        recipeId={recipeId}
        onSuccess={handleIngredientAdded}
      />
    </div>
  )
}
