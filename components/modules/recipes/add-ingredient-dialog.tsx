'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2, X, Plus } from 'lucide-react'

interface AddIngredientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recipeId: string
  onSuccess: () => void
}

const ingredientSchema = z.object({
  ingredientId: z.string().min(1, 'Selecione um ingrediente'),
  quantity: z.coerce.number().min(0.01, 'Quantidade deve ser maior que 0'),
  costPerUnit: z.coerce.number().min(0, 'Custo deve ser não-negativo'),
})

type IngredientFormData = z.infer<typeof ingredientSchema>

export function AddIngredientDialog({
  open,
  onOpenChange,
  recipeId,
  onSuccess,
}: AddIngredientDialogProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<IngredientFormData>({
    resolver: zodResolver(ingredientSchema),
  })

  // Fetch user's restaurant
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('users_profiles')
        .select('restaurant_id')
        .eq('id', user!.id)
        .single()
      return data
    },
    enabled: !!user,
  })

  // Fetch available ingredients
  const { data: ingredients = [] } = useQuery({
    queryKey: ['available-ingredients', profile?.restaurant_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, name, unit, cost_per_unit')
        .eq('restaurant_id', profile!.restaurant_id)
        .order('name')

      if (error) throw error
      return data || []
    },
    enabled: !!profile?.restaurant_id,
  })

  const selectedIngredientId = watch('ingredientId')
  const selectedIngredient = ingredients.find(
    (i: any) => i.id === selectedIngredientId
  )

  const onSubmit = async (data: IngredientFormData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase.from('recipe_ingredients').insert({
        recipe_id: recipeId,
        ingredient_id: data.ingredientId,
        quantity: data.quantity,
        unit: selectedIngredient?.unit || 'kg',
        cost_per_unit: data.costPerUnit,
      })

      if (error) throw error

      toast({
        title: 'Sucesso',
        description: 'Ingrediente adicionado à receita',
      })

      reset()
      onSuccess()
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="relative w-full max-w-md bg-brand-black border-brand-purple/20">
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 hover:bg-brand-purple/20 rounded-lg transition-colors z-10"
          >
            <X className="w-5 h-5 text-brand-gray" />
          </button>

          <CardHeader>
            <CardTitle className="text-xl text-brand-white">
              Adicionar Ingrediente
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Select Ingredient */}
              <div className="space-y-2">
                <Label htmlFor="ingredientId" className="text-brand-white">
                  Ingrediente *
                </Label>
                <select
                  {...register('ingredientId')}
                  id="ingredientId"
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                >
                  <option value="">Selecione um ingrediente</option>
                  {ingredients.map((ing: any) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({ing.unit})
                    </option>
                  ))}
                </select>
                {errors.ingredientId && (
                  <p className="text-red-400 text-sm">{errors.ingredientId.message}</p>
                )}
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-brand-white">
                  Quantidade *
                </Label>
                <div className="flex gap-2">
                  <Input
                    {...register('quantity')}
                    id="quantity"
                    type="number"
                    step="0.01"
                    placeholder="1"
                    disabled={isLoading}
                    className="flex-1 bg-brand-black/50 border-brand-purple/20"
                  />
                  <div className="flex items-center px-4 py-2 bg-brand-black/50 border border-brand-purple/20 rounded-lg text-brand-gray">
                    {selectedIngredient?.unit || 'un'}
                  </div>
                </div>
                {errors.quantity && (
                  <p className="text-red-400 text-sm">{errors.quantity.message}</p>
                )}
              </div>

              {/* Cost Per Unit */}
              <div className="space-y-2">
                <Label htmlFor="costPerUnit" className="text-brand-white">
                  Custo Unitário (R$) *
                </Label>
                <Input
                  {...register('costPerUnit')}
                  id="costPerUnit"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  disabled={isLoading}
                  className="bg-brand-black/50 border-brand-purple/20"
                />
                {errors.costPerUnit && (
                  <p className="text-red-400 text-sm">{errors.costPerUnit.message}</p>
                )}
              </div>

              {/* Summary */}
              {watch('quantity') && watch('costPerUnit') && (
                <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-3">
                  <p className="text-xs text-brand-gray mb-1">Custo Total</p>
                  <p className="text-lg font-bold text-brand-purple">
                    R$ {(Number(watch('quantity')) * Number(watch('costPerUnit'))).toFixed(2)}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-brand-purple/10">
                <Button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  disabled={isLoading}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 btn-primary gap-2 flex items-center justify-center"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLoading ? 'Adicionando...' : (
                    <>
                      <Plus className="w-4 h-4" />
                      Adicionar
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
