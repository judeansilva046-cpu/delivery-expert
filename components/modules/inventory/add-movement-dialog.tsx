'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Loader2, X, TrendingUp, TrendingDown, AlertCircle, Trash2 } from 'lucide-react'

interface AddMovementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ingredientId: string
  currentStock: number
  unit: string
  onSuccess: () => void
}

const movementSchema = z.object({
  type: z.enum(['entry', 'exit', 'adjustment', 'waste'], {
    errorMap: () => ({ message: 'Tipo de movimentação obrigatório' }),
  }),
  quantity: z.coerce.number().min(0.01, 'Quantidade deve ser maior que 0'),
  notes: z.string().optional(),
})

type MovementFormData = z.infer<typeof movementSchema>

const movementTypes = [
  {
    value: 'entry',
    label: 'Entrada',
    description: 'Recebimento de fornecedor',
    icon: TrendingUp,
    color: 'from-green-500/20 to-green-600/20 border-green-500/30',
  },
  {
    value: 'exit',
    label: 'Saída',
    description: 'Uso em receita',
    icon: TrendingDown,
    color: 'from-red-500/20 to-red-600/20 border-red-500/30',
  },
  {
    value: 'adjustment',
    label: 'Ajuste',
    description: 'Correção de estoque',
    icon: AlertCircle,
    color: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
  },
  {
    value: 'waste',
    label: 'Desperdício',
    description: 'Perda/descarte',
    icon: Trash2,
    color: 'from-orange-500/20 to-orange-600/20 border-orange-500/30',
  },
]

export function AddMovementDialog({
  open,
  onOpenChange,
  ingredientId,
  currentStock,
  unit,
  onSuccess,
}: AddMovementDialogProps) {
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
  } = useForm<MovementFormData>({
    resolver: zodResolver(movementSchema),
    defaultValues: {
      type: 'entry',
      quantity: 0,
      notes: '',
    },
  })

  const selectedType = watch('type')
  const selectedMovement = movementTypes.find((m) => m.value === selectedType)
  const Icon = selectedMovement?.icon || TrendingUp

  const onSubmit = async (data: MovementFormData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase.from('stock_movements').insert({
        ingredient_id: ingredientId,
        type: data.type,
        quantity: data.quantity,
        unit: unit,
        notes: data.notes,
        created_by: user?.id,
      })

      if (error) throw error

      // Se for saída ou desperdício, atualizar estoque
      if (data.type === 'exit' || data.type === 'waste') {
        const { error: updateError } = await supabase
          .from('ingredients')
          .update({
            current_stock: currentStock - data.quantity,
          })
          .eq('id', ingredientId)

        if (updateError) throw updateError
      }

      // Se for entrada, atualizar estoque
      if (data.type === 'entry') {
        const { error: updateError } = await supabase
          .from('ingredients')
          .update({
            current_stock: currentStock + data.quantity,
          })
          .eq('id', ingredientId)

        if (updateError) throw updateError
      }

      toast({
        title: 'Sucesso',
        description: `Movimentação de ${selectedMovement?.label.toLowerCase()} registrada`,
      })

      reset()
      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao registrar movimentação',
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
              Registrar Movimentação
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Type Selection */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Tipo de Movimentação
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {movementTypes.map((movement) => (
                    <label
                      key={movement.value}
                      className={`relative border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedType === movement.value
                          ? 'border-brand-purple/50 bg-brand-purple/10'
                          : 'border-brand-purple/10 bg-brand-black/30 hover:border-brand-purple/30'
                      }`}
                    >
                      <input
                        type="radio"
                        value={movement.value}
                        {...register('type')}
                        className="sr-only"
                      />

                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${
                          movement.value === 'entry' ? 'text-green-400' :
                          movement.value === 'exit' ? 'text-red-400' :
                          movement.value === 'waste' ? 'text-orange-400' :
                          'text-blue-400'
                        }`} />
                        <div>
                          <p className="text-sm font-semibold text-brand-white">
                            {movement.label}
                          </p>
                          <p className="text-xs text-brand-gray">
                            {movement.description}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                {errors.type && (
                  <p className="text-red-400 text-sm">{errors.type.message}</p>
                )}
              </div>

              {/* Quantity */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-brand-white">
                  Detalhes
                </h3>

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
                      placeholder="0"
                      disabled={isLoading}
                      className="flex-1 bg-brand-black/50 border-brand-purple/20"
                    />
                    <div className="flex items-center px-4 py-2 bg-brand-black/50 border border-brand-purple/20 rounded-lg text-brand-gray">
                      {unit}
                    </div>
                  </div>
                  {errors.quantity && (
                    <p className="text-red-400 text-sm">{errors.quantity.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-brand-white">
                    Notas
                  </Label>
                  <textarea
                    {...register('notes')}
                    id="notes"
                    placeholder="Ex: Recebimento do fornecedor XYZ, Lote 12345"
                    rows={3}
                    disabled={isLoading}
                    className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                  />
                </div>
              </div>

              {/* Preview */}
              {watch('quantity') > 0 && (
                <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-3">
                  <p className="text-xs text-brand-gray mb-2">Resumo</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-brand-gray">Estoque Atual</span>
                      <span className="text-brand-white font-semibold">
                        {currentStock} {unit}
                      </span>
                    </div>
                    <div className="flex justify-between text-brand-purple">
                      <span>Movimentação ({selectedMovement?.label})</span>
                      <span>
                        {selectedType === 'entry' || selectedType === 'adjustment' && selectedMovement?.value !== 'adjustment'
                          ? '+'
                          : '-'}
                        {watch('quantity')} {unit}
                      </span>
                    </div>
                    <div className="border-t border-brand-purple/20 pt-1 flex justify-between font-semibold text-brand-white mt-2">
                      <span>Novo Estoque</span>
                      <span>
                        {selectedType === 'entry'
                          ? currentStock + watch('quantity')
                          : currentStock - watch('quantity')}{' '}
                        {unit}
                      </span>
                    </div>
                  </div>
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
                  {isLoading ? 'Registrando...' : 'Registrar Movimentação'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
