'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Recipe } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2, X } from 'lucide-react'

interface RecipeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recipe?: Recipe | null
  onSuccess: () => void
  restaurantId: string
}

const recipeSchema = z.object({
  name: z.string().min(3, 'Nome com mínimo 3 caracteres'),
  description: z.string().optional(),
  category: z.string().optional(),
  yield: z.coerce.number().min(0.1, 'Rendimento deve ser maior que 0'),
  final_weight: z.coerce.number().optional(),
  prep_time_minutes: z.coerce.number().optional(),
  preparation_mode: z.string().optional(),
})

type RecipeFormData = z.infer<typeof recipeSchema>

export function RecipeDialog({
  open,
  onOpenChange,
  recipe,
  onSuccess,
  restaurantId,
}: RecipeDialogProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RecipeFormData>({
    resolver: zodResolver(recipeSchema),
    defaultValues: recipe ? {
      name: recipe.name,
      description: recipe.description || '',
      category: recipe.category || '',
      yield: recipe.yield,
      final_weight: recipe.final_weight || undefined,
      prep_time_minutes: recipe.prep_time_minutes || undefined,
      preparation_mode: recipe.preparation_mode || '',
    } : {
      yield: 1,
    },
  })

  React.useEffect(() => {
    if (recipe) {
      reset({
        name: recipe.name,
        description: recipe.description || '',
        category: recipe.category || '',
        yield: recipe.yield,
        final_weight: recipe.final_weight || undefined,
        prep_time_minutes: recipe.prep_time_minutes || undefined,
        preparation_mode: recipe.preparation_mode || '',
      })
    } else {
      reset({ yield: 1 })
    }
  }, [recipe, reset])

  const onSubmit = async (data: RecipeFormData) => {
    setIsLoading(true)

    try {
      if (recipe?.id) {
        // Update
        const { error } = await supabase
          .from('recipes')
          .update({
            name: data.name,
            description: data.description,
            category: data.category,
            yield: data.yield,
            final_weight: data.final_weight,
            prep_time_minutes: data.prep_time_minutes,
            preparation_mode: data.preparation_mode,
          })
          .eq('id', recipe.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Receita atualizada com sucesso',
        })
      } else {
        // Create
        const { error } = await supabase.from('recipes').insert({
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          restaurant_id: restaurantId,
          name: data.name,
          description: data.description,
          category: data.category,
          yield: data.yield,
          final_weight: data.final_weight,
          prep_time_minutes: data.prep_time_minutes,
          preparation_mode: data.preparation_mode,
          cost: 0,
          cmv_percentage: 0,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Receita criada com sucesso',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar receita',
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
              {recipe ? 'Editar Receita' : 'Nova Receita'}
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
                    Nome da Receita *
                  </Label>
                  <Input
                    {...register('name')}
                    id="name"
                    placeholder="Ex: Hambúrguer Premium"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.name && (
                    <p className="text-red-400 text-sm">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-brand-white">
                    Descrição
                  </Label>
                  <textarea
                    {...register('description')}
                    id="description"
                    placeholder="Descrição detalhada da receita"
                    rows={3}
                    disabled={isLoading}
                    className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-brand-white">
                      Categoria
                    </Label>
                    <Input
                      {...register('category')}
                      id="category"
                      placeholder="Ex: Burgers"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="yield" className="text-brand-white">
                      Rendimento (porções) *
                    </Label>
                    <Input
                      {...register('yield')}
                      id="yield"
                      type="number"
                      step="0.1"
                      placeholder="1"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                    {errors.yield && (
                      <p className="text-red-400 text-sm">{errors.yield.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Especificações
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="final_weight" className="text-brand-white">
                      Peso Final (gramas)
                    </Label>
                    <Input
                      {...register('final_weight')}
                      id="final_weight"
                      type="number"
                      placeholder="300"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prep_time_minutes" className="text-brand-white">
                      Tempo de Preparo (minutos)
                    </Label>
                    <Input
                      {...register('prep_time_minutes')}
                      id="prep_time_minutes"
                      type="number"
                      placeholder="15"
                      disabled={isLoading}
                      className="bg-brand-black/50 border-brand-purple/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preparation_mode" className="text-brand-white">
                    Modo de Preparo
                  </Label>
                  <textarea
                    {...register('preparation_mode')}
                    id="preparation_mode"
                    placeholder="Descreva passo a passo..."
                    rows={3}
                    disabled={isLoading}
                    className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                  />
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
                    : recipe
                    ? 'Atualizar'
                    : 'Criar Receita'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
