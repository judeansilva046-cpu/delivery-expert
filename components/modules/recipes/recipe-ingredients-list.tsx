'use client'

import React from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Trash2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface RecipeIngredientsListProps {
  ingredients: any[]
  onRefresh: () => void
  recipeId: string
}

export function RecipeIngredientsList({
  ingredients,
  onRefresh,
  recipeId,
}: RecipeIngredientsListProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isDeleting, setIsDeleting] = React.useState<string | null>(null)

  const handleDelete = async (ingredientId: string) => {
    setIsDeleting(ingredientId)

    try {
      const { error } = await supabase
        .from('recipe_ingredients')
        .delete()
        .eq('recipe_id', recipeId)
        .eq('ingredient_id', ingredientId)

      if (error) throw error

      toast({
        title: 'Ingrediente removido',
        description: 'O ingrediente foi removido da receita',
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

  if (ingredients.length === 0) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
        <p className="text-brand-gray">Nenhum ingrediente adicionado</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Table Header */}
      <div className="hidden md:grid grid-cols-12 gap-4 text-xs text-brand-gray font-semibold px-4 py-2">
        <div className="col-span-4">Ingrediente</div>
        <div className="col-span-2 text-right">Quantidade</div>
        <div className="col-span-2 text-right">Unitário</div>
        <div className="col-span-2 text-right">Subtotal</div>
        <div className="col-span-1 text-center">Ação</div>
      </div>

      {/* Rows */}
      {ingredients.map((item: any) => {
        const subtotal = (item.quantity || 0) * (item.cost_per_unit || 0)

        return (
          <div
            key={item.id}
            className="bg-brand-black/30 rounded-lg border border-brand-purple/10 p-4 hover:border-brand-purple/20 transition-all"
          >
            {/* Desktop */}
            <div className="hidden md:grid grid-cols-12 gap-4 items-center">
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
                  {item.quantity || 0}
                </p>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-white">
                  {formatCurrency(item.cost_per_unit || 0)}
                </p>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-brand-purple font-semibold">
                  {formatCurrency(subtotal)}
                </p>
              </div>

              <div className="col-span-1 flex justify-center">
                <Button
                  onClick={() => handleDelete(item.ingredient_id)}
                  disabled={isDeleting === item.ingredient_id}
                  variant="outline"
                  size="icon"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Mobile */}
            <div className="md:hidden space-y-3">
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
                  onClick={() => handleDelete(item.ingredient_id)}
                  disabled={isDeleting === item.ingredient_id}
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
                  <p className="text-brand-white font-medium">{item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Unitário</p>
                  <p className="text-brand-white font-medium">
                    {formatCurrency(item.cost_per_unit || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-brand-gray text-xs mb-1">Subtotal</p>
                  <p className="text-brand-purple font-semibold">
                    {formatCurrency(subtotal)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )
      })}

      {/* Total */}
      <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-4 mt-4">
        <div className="flex justify-between items-center">
          <p className="text-brand-white font-semibold">Custo Total</p>
          <p className="text-2xl font-bold text-brand-purple">
            {formatCurrency(
              ingredients.reduce(
                (sum: number, item: any) =>
                  sum + ((item.quantity || 0) * (item.cost_per_unit || 0)),
                0
              )
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
