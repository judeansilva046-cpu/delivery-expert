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

interface SupplierDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  supplier?: any
  onSuccess: () => void
  restaurantId: string
}

const supplierSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  cnpj: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
})

type SupplierFormData = z.infer<typeof supplierSchema>

export function SupplierDialog({
  open,
  onOpenChange,
  supplier,
  onSuccess,
  restaurantId,
}: SupplierDialogProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: supplier ? {
      name: supplier.name,
      email: supplier.email || '',
      phone: supplier.phone || '',
      cnpj: supplier.cnpj || '',
      address: supplier.address || '',
      notes: supplier.notes || '',
    } : {},
  })

  React.useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name,
        email: supplier.email || '',
        phone: supplier.phone || '',
        cnpj: supplier.cnpj || '',
        address: supplier.address || '',
        notes: supplier.notes || '',
      })
    } else {
      reset({})
    }
  }, [supplier, reset])

  const onSubmit = async (data: SupplierFormData) => {
    setIsLoading(true)

    try {
      if (supplier?.id) {
        // Update
        const { error } = await supabase
          .from('suppliers')
          .update({
            name: data.name,
            email: data.email || null,
            phone: data.phone || null,
            cnpj: data.cnpj || null,
            address: data.address || null,
            notes: data.notes || null,
          })
          .eq('id', supplier.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Fornecedor atualizado com sucesso',
        })
      } else {
        // Create
        const { error } = await supabase.from('suppliers').insert({
          restaurant_id: restaurantId,
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          name: data.name,
          email: data.email || null,
          phone: data.phone || null,
          cnpj: data.cnpj || null,
          address: data.address || null,
          notes: data.notes || null,
          is_active: true,
          created_by: user?.id,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Fornecedor criado com sucesso',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar fornecedor',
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
              {supplier ? 'Editar Fornecedor' : 'Novo Fornecedor'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-brand-white">
                  Nome do Fornecedor *
                </Label>
                <Input
                  {...register('name')}
                  id="name"
                  placeholder="Ex: Fornecedor ABC"
                  disabled={isLoading}
                  className="bg-brand-black/50 border-brand-purple/20"
                />
                {errors.name && (
                  <p className="text-red-400 text-sm">{errors.name.message}</p>
                )}
              </div>

              {/* Email and Phone */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-brand-white">
                    Email
                  </Label>
                  <Input
                    {...register('email')}
                    id="email"
                    type="email"
                    placeholder="contato@fornecedor.com"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-brand-white">
                    Telefone
                  </Label>
                  <Input
                    {...register('phone')}
                    id="phone"
                    placeholder="(11) 98765-4321"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                </div>
              </div>

              {/* CNPJ and Address */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cnpj" className="text-brand-white">
                    CNPJ
                  </Label>
                  <Input
                    {...register('cnpj')}
                    id="cnpj"
                    placeholder="XX.XXX.XXX/XXXX-XX"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-brand-white">
                    Endereço
                  </Label>
                  <Input
                    {...register('address')}
                    id="address"
                    placeholder="Rua, número, bairro"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-brand-white">
                  Notas
                </Label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  placeholder="Observações sobre o fornecedor..."
                  rows={3}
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
                    : supplier
                    ? 'Atualizar'
                    : 'Criar Fornecedor'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
