'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2, X, Plus } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface AddPurchaseItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  purchaseId: string
  restaurantId: string
  onSuccess: () => void
}

const itemSchema = z.object({
  ingredient_id: z.string().min(1, 'Selecione um ingrediente'),
  quantity: z.coerce.number().min(0.01, 'Quantidade deve ser maior que 0'),
  unit_price: z.coerce.number().min(0, 'Preço deve ser não-negativo'),
})

type ItemFormData = z.infer<typeof itemSchema>

export function AddPurchaseItemDialog({
  open,
  onOpenChange,
  purchaseId,
  restaurantId,
  onSuccess,
}: AddPurchaseItemDialogProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
  })

  // Fetch ingredients
  const { data: ingredients = [] } = useQuery({
    queryKey: ['purchase-ingredients', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, name, unit, cost_per_unit')
        .eq('restaurant_id', restaurantId)
        .order('name')

      if (error) throw error
      return data || []
    },
  })

  const selectedIngredientId = watch('ingredient_id')
  const selectedIngredient = ingredients.find(
    (i: any) => i.id === selectedIngredientId
  )
  const quantity = watch('quantity')
  const unitPrice = watch('unit_price')
  const subtotal = (quantity || 0) * (unitPrice || 0)

  const onSubmit = async (data: ItemFormData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase.from('purchase_items').insert({
        purchase_id: purchaseId,
        ingredient_id: data.ingredient_id,
        quantity: data.quantity,
        unit: selectedIngredient?.unit || 'un',
        unit_price: data.unit_price,
        subtotal: data.quantity * data.unit_price,
      })

      if (error) throw error

      toast({
        title: 'Sucesso',
        description: 'Item adicionado ao pedido',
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
              Adicionar Item ao Pedido
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Select Ingredient */}
              <div className="space-y-2">
                <Label htmlFor="ingredient_id" className="text-brand-white">
                  Ingrediente *
                </Label>
                <select
                  {...register('ingredient_id')}
                  id="ingredient_id"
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
                {errors.ingredient_id && (
                  <p className="text-red-400 text-sm">{errors.ingredient_id.message}</p>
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

              {/* Unit Price */}
              <div className="space-y-2">
                <Label htmlFor="unit_price" className="text-brand-white">
                  Preço Unitário (R$) *
                </Label>
                <Input
                  {...register('unit_price')}
                  id="unit_price"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  disabled={isLoading}
                  className="bg-brand-black/50 border-brand-purple/20"
                />
                {errors.unit_price && (
                  <p className="text-red-400 text-sm">{errors.unit_price.message}</p>
                )}
              </div>

              {/* Summary */}
              {quantity && unitPrice && (
                <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-3">
                  <p className="text-xs text-brand-gray mb-1">Subtotal</p>
                  <p className="text-lg font-bold text-brand-purple">
                    {formatCurrency(subtotal)}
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
