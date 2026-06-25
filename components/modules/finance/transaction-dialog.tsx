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
import { Loader2, X } from 'lucide-react'

interface TransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: any
  onSuccess: () => void
  restaurantId: string
}

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().min(0.01, 'Valor deve ser maior que 0'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  category: z.string().optional(),
  transaction_date: z.string().optional(),
  notes: z.string().optional(),
})

type TransactionFormData = z.infer<typeof transactionSchema>

const CATEGORIES = {
  income: ['Vendas', 'Serviços', 'Devolução', 'Outro'],
  expense: ['Matéria Prima', 'Salários', 'Aluguel', 'Utilidades', 'Manutenção', 'Outro'],
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
  onSuccess,
  restaurantId,
}: TransactionDialogProps) {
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
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: transaction ? {
      type: transaction.type,
      amount: transaction.amount,
      description: transaction.description,
      category: transaction.category || '',
      transaction_date: transaction.transaction_date || new Date().toISOString().split('T')[0],
      notes: transaction.notes || '',
    } : {
      type: 'income',
      transaction_date: new Date().toISOString().split('T')[0],
    },
  })

  const selectedType = watch('type')

  React.useEffect(() => {
    if (transaction) {
      reset({
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        category: transaction.category || '',
        transaction_date: transaction.transaction_date,
        notes: transaction.notes || '',
      })
    } else {
      reset({ type: 'income', transaction_date: new Date().toISOString().split('T')[0] })
    }
  }, [transaction, reset])

  const onSubmit = async (data: TransactionFormData) => {
    setIsLoading(true)

    try {
      if (transaction?.id) {
        // Update
        const { error } = await supabase
          .from('financial_transactions')
          .update({
            type: data.type,
            amount: data.amount,
            description: data.description,
            category: data.category || null,
            transaction_date: data.transaction_date,
            notes: data.notes || null,
          })
          .eq('id', transaction.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Transação atualizada com sucesso',
        })
      } else {
        // Create
        const { error } = await supabase.from('financial_transactions').insert({
          restaurant_id: restaurantId,
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          type: data.type,
          amount: data.amount,
          description: data.description,
          category: data.category || null,
          transaction_date: data.transaction_date,
          notes: data.notes || null,
          created_by: user?.id,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Transação criada com sucesso',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar transação',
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
        <Card className="relative w-full max-w-2xl bg-brand-black border-brand-purple/20 max-h-[90vh] overflow-y-auto">
          {/* Close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 p-2 hover:bg-brand-purple/20 rounded-lg transition-colors z-10"
          >
            <X className="w-5 h-5 text-brand-gray" />
          </button>

          <CardHeader>
            <CardTitle className="text-2xl text-brand-white">
              {transaction ? 'Editar Transação' : 'Nova Transação'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Type */}
              <div className="space-y-2">
                <Label htmlFor="type" className="text-brand-white">
                  Tipo *
                </Label>
                <select
                  {...register('type')}
                  id="type"
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                >
                  <option value="income">Receita</option>
                  <option value="expense">Despesa</option>
                </select>
              </div>

              {/* Amount and Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-brand-white">
                    Valor (R$) *
                  </Label>
                  <Input
                    {...register('amount')}
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.amount && (
                    <p className="text-red-400 text-sm">{errors.amount.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction_date" className="text-brand-white">
                    Data
                  </Label>
                  <Input
                    {...register('transaction_date')}
                    id="transaction_date"
                    type="date"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-brand-white">
                  Descrição *
                </Label>
                <Input
                  {...register('description')}
                  id="description"
                  placeholder="Ex: Venda do dia, Compra de ingredientes..."
                  disabled={isLoading}
                  className="bg-brand-black/50 border-brand-purple/20"
                />
                {errors.description && (
                  <p className="text-red-400 text-sm">{errors.description.message}</p>
                )}
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-brand-white">
                  Categoria
                </Label>
                <select
                  {...register('category')}
                  id="category"
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                >
                  <option value="">Selecione uma categoria</option>
                  {(selectedType === 'income' ? CATEGORIES.income : CATEGORIES.expense).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-brand-white">
                  Observações
                </Label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  placeholder="Notas adicionais..."
                  rows={2}
                  disabled={isLoading}
                  className="w-full bg-brand-black/50 border border-brand-purple/20 rounded-lg px-4 py-2 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-1 focus:ring-brand-purple/50 transition-smooth"
                />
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
                    : transaction
                    ? 'Atualizar'
                    : 'Criar Transação'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
