'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Ingredient } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2, X } from 'lucide-react'

interface IngredientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ingredient?: Ingredient | null
  onSuccess: () => void
  restaurantId: string
}

const ingredientSchema = z.object({
  name: z.string().min(3, 'Nome com mínimo 3 caracteres'),
  unit: z.string().min(1, 'Unidade obrigatória').max(50),
  current_stock: z.coerce.number().min(0, 'Deve ser >= 0'),
  minimum_stock: z.coerce.number().min(0, 'Deve ser >= 0'),
  cost_per_unit: z.coerce.number().min(0, 'Deve ser >= 0'),
})

type IngredientFormData = z.infer<typeof ingredientSchema>

const units = [
  { value: 'kg', label: 'Quilograma (kg)' },
  { value: 'g', label: 'Grama (g)' },
  { value: 'l', label: 'Litro (L)' },
  { value: 'ml', label: 'Mililitro (ml)' },
  { value: 'un', label: 'Unidade (un)' },
  { value: 'dz', label: 'Dúzia (dz)' },
  { value: 'pct', label: 'Pacote (pct)' },
  { value: 'cx', label: 'Caixa (cx)' },
]

export function IngredientDialog({
  open,
  onOpenChange,
  ingredient,
  onSuccess,
  restaurantId,
}: IngredientDialogProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<IngredientFormData>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: ingredient ? {
      name: ingredient.name,
      unit: ingredient.unit,
      current_stock: ingredient.current_stock,
      minimum_stock: ingredient.minimum_stock,
      cost_per_unit: ingredient.cost_per_unit,
    } : {
      unit: 'kg',
      current_stock: 0,
      minimum_stock: 0,
      cost_per_unit: 0,
    },
  })

  React.useEffect(() => {
    if (ingredient) {
      reset({
        name: ingredient.name,
        unit: ingredient.unit,
        current_stock: ingredient.current_stock,
        minimum_stock: ingredient.minimum_stock,
        cost_per_unit: ingredient.cost_per_unit,
      })
    } else {
      reset({ unit: 'kg' })
    }
  }, [ingredient, reset])

  const onSubmit = async (data: IngredientFormData) => {
    setIsLoading(true)

    try {
      if (ingredient?.id) {
        // Update
        const { error } = await supabase
          .from('ingredients')
          .update({
            name: data.name,
            unit: data.unit,
            current_stock: data.current_stock,
            minimum_stock: data.minimum_stock,
            cost_per_unit: data.cost_per_unit,
          })
          .eq('id', ingredient.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Ingrediente atualizado',
        })
      } else {
        // Create
        const { error } = await supabase.from('ingredients').insert({
          restaurant_id: restaurantId,
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          name: data.name,
          unit: data.unit,
          current_stock: data.current_stock,
          minimum_stock: data.minimum_stock,
          cost_per_unit: data.cost_per_unit,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Ingrediente criado',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar ingrediente',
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
        <Card className="relative w-full max-w-2xl bg-brand-black border-brand-purple/20">
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 hover:bg-brand-purple/20 rounded-lg transition-colors z-10"
          >
            <X className="w-5 h-5 text-brand-gray" />
          </button>

          <CardHeader>
            <CardTitle className="text-2xl text-brand-white">
              {ingredient ? 'Editar Ingrediente' : 'Novo Ingrediente'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Informações Básicas
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-brand-white">
                    Nome do Ingrediente *
                  </Label>
                  <Input
                    {...register('name')}
                    id="name"
                    placeholder="Ex: Farinha de Trigo"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.name && (
                    <p className="text-red-400 text-sm">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unit" className="text-brand-white">
                    Unidade de Medida *
                  </Label>
                  <select
                    {...register('unit')}
                    id="unit"
                    disabled={isLoading}
                    className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                  >
                    {units.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                  {errors.unit && (
                    <p className="text-red-400 text-sm">{errors.unit.message}</p>
                  )}
                </div>
              </div>

              {/* Stock Levels */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Níveis de Estoque
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="current_stock" className="text-brand-white">
                      Estoque Atual *
                    </Label>
                    <Input
                      {...register('current_stock')}
                      id="current_stock"
                      type="number"
                      step="0.01"
                      placeholder="0"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                    {errors.current_stock && (
                      <p className="text-red-400 text-sm">
                        {errors.current_stock.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minimum_stock" className="text-brand-white">
                      Estoque Mínimo *
                    </Label>
                    <Input
                      {...register('minimum_stock')}
                      id="minimum_stock"
                      type="number"
                      step="0.01"
                      placeholder="0"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                    {errors.minimum_stock && (
                      <p className="text-red-400 text-sm">
                        {errors.minimum_stock.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-3">
                  <p className="text-xs text-brand-gray mb-1">
                    ℹ️ Quando o estoque cair abaixo do mínimo, um alerta será exibido
                  </p>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Custo
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="cost_per_unit" className="text-brand-white">
                    Custo Unitário (R$) *
                  </Label>
                  <Input
                    {...register('cost_per_unit')}
                    id="cost_per_unit"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.cost_per_unit && (
                    <p className="text-red-400 text-sm">
                      {errors.cost_per_unit.message}
                    </p>
                  )}
                </div>
              </div>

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
                  {isLoading
                    ? 'Salvando...'
                    : ingredient
                    ? 'Atualizar'
                    : 'Criar Ingrediente'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
