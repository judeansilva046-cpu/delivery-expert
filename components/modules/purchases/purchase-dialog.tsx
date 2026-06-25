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
import { Loader2, X } from 'lucide-react'

interface PurchaseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  purchase?: any
  onSuccess: () => void
  restaurantId: string
}

const purchaseSchema = z.object({
  supplier_id: z.string().min(1, 'Selecione um fornecedor'),
  status: z.enum(['pending', 'confirmed', 'received', 'cancelled']),
  total_amount: z.coerce.number().min(0, 'Valor deve ser não-negativo'),
  notes: z.string().optional(),
})

type PurchaseFormData = z.infer<typeof purchaseSchema>

export function PurchaseDialog({
  open,
  onOpenChange,
  purchase,
  onSuccess,
  restaurantId,
}: PurchaseDialogProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: purchase ? {
      supplier_id: purchase.supplier_id,
      status: purchase.status,
      total_amount: purchase.total_amount,
      notes: purchase.notes || '',
    } : {
      status: 'pending',
      total_amount: 0,
    },
  })

  // Fetch suppliers
  const { data: suppliers = [] } = useQuery({
    queryKey: ['suppliers', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suppliers')
        .select('id, name, email, phone')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      return data || []
    },
  })

  React.useEffect(() => {
    if (purchase) {
      reset({
        supplier_id: purchase.supplier_id,
        status: purchase.status,
        total_amount: purchase.total_amount,
        notes: purchase.notes || '',
      })
    } else {
      reset({ status: 'pending' })
    }
  }, [purchase, reset])

  const onSubmit = async (data: PurchaseFormData) => {
    setIsLoading(true)

    try {
      if (purchase?.id) {
        // Update
        const { error } = await supabase
          .from('purchases')
          .update({
            supplier_id: data.supplier_id,
            status: data.status,
            total_amount: data.total_amount,
            notes: data.notes,
          })
          .eq('id', purchase.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Pedido atualizado com sucesso',
        })
      } else {
        // Create
        const { error } = await supabase.from('purchases').insert({
          restaurant_id: restaurantId,
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          supplier_id: data.supplier_id,
          status: data.status,
          total_amount: data.total_amount,
          notes: data.notes,
          created_by: user?.id,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Pedido criado com sucesso',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar pedido',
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
              {purchase ? 'Editar Pedido' : 'Novo Pedido de Compra'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Supplier */}
              <div className="space-y-2">
                <Label htmlFor="supplier_id" className="text-brand-white">
                  Fornecedor *
                </Label>
                <select
                  {...register('supplier_id')}
                  id="supplier_id"
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                >
                  <option value="">Selecione um fornecedor</option>
                  {suppliers.map((sup: any) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} {sup.email ? `(${sup.email})` : ''}
                    </option>
                  ))}
                </select>
                {errors.supplier_id && (
                  <p className="text-red-400 text-sm">{errors.supplier_id.message}</p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status" className="text-brand-white">
                  Status *
                </Label>
                <select
                  {...register('status')}
                  id="status"
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                >
                  <option value="pending">Pendente</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="received">Recebido</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>

              {/* Total Amount */}
              <div className="space-y-2">
                <Label htmlFor="total_amount" className="text-brand-white">
                  Valor Total (R$) *
                </Label>
                <Input
                  {...register('total_amount')}
                  id="total_amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  disabled={isLoading}
                  className="bg-brand-black/50 border-brand-purple/20"
                />
                {errors.total_amount && (
                  <p className="text-red-400 text-sm">{errors.total_amount.message}</p>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-brand-white">
                  Notas
                </Label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  placeholder="Observações sobre o pedido..."
                  rows={3}
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                />
              </div>

              {/* Info */}
              <div className="bg-brand-purple/10 rounded-lg border border-brand-purple/20 p-3">
                <p className="text-xs text-brand-gray">
                  ℹ️ Após criar o pedido, você poderá adicionar itens individuais
                </p>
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
                    : purchase
                    ? 'Atualizar'
                    : 'Criar Pedido'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
