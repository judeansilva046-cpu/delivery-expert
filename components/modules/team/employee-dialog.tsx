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

interface EmployeeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee?: any
  onSuccess: () => void
  restaurantId: string
}

const employeeSchema = z.object({
  full_name: z.string().min(1, 'Nome é obrigatório'),
  role: z.string().min(1, 'Cargo é obrigatório'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  salary: z.coerce.number().min(0, 'Salário deve ser não-negativo'),
  hire_date: z.string().optional(),
  notes: z.string().optional(),
})

type EmployeeFormData = z.infer<typeof employeeSchema>

export function EmployeeDialog({
  open,
  onOpenChange,
  employee,
  onSuccess,
  restaurantId,
}: EmployeeDialogProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee ? {
      full_name: employee.full_name,
      role: employee.role || '',
      email: employee.email || '',
      phone: employee.phone || '',
      salary: employee.salary || 0,
      hire_date: employee.hire_date || '',
      notes: employee.notes || '',
    } : {
      salary: 0,
    },
  })

  React.useEffect(() => {
    if (employee) {
      reset({
        full_name: employee.full_name,
        role: employee.role || '',
        email: employee.email || '',
        phone: employee.phone || '',
        salary: employee.salary || 0,
        hire_date: employee.hire_date || '',
        notes: employee.notes || '',
      })
    } else {
      reset({})
    }
  }, [employee, reset])

  const onSubmit = async (data: EmployeeFormData) => {
    setIsLoading(true)

    try {
      if (employee?.id) {
        // Update
        const { error } = await supabase
          .from('employees')
          .update({
            full_name: data.full_name,
            role: data.role,
            email: data.email || null,
            phone: data.phone || null,
            salary: data.salary,
            hire_date: data.hire_date || null,
            notes: data.notes || null,
          })
          .eq('id', employee.id)

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Colaborador atualizado com sucesso',
        })
      } else {
        // Create
        const { error } = await supabase.from('employees').insert({
          restaurant_id: restaurantId,
          tenant_id: (await supabase.auth.getUser()).data.user?.user_metadata?.tenant_id,
          full_name: data.full_name,
          role: data.role,
          email: data.email || null,
          phone: data.phone || null,
          salary: data.salary,
          hire_date: data.hire_date || null,
          notes: data.notes || null,
          status: 'active',
          created_by: user?.id,
        })

        if (error) throw error

        toast({
          title: 'Sucesso',
          description: 'Colaborador criado com sucesso',
        })
      }

      onSuccess()
    } catch (err: any) {
      console.error('Error:', err)
      toast({
        title: 'Erro',
        description: err.message || 'Erro ao salvar colaborador',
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
              {employee ? 'Editar Colaborador' : 'Novo Colaborador'}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name and Role */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-brand-white">
                    Nome Completo *
                  </Label>
                  <Input
                    {...register('full_name')}
                    id="full_name"
                    placeholder="João Silva"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.full_name && (
                    <p className="text-red-400 text-sm">{errors.full_name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role" className="text-brand-white">
                    Cargo *
                  </Label>
                  <Input
                    {...register('role')}
                    id="role"
                    placeholder="Chef de Cozinha"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.role && (
                    <p className="text-red-400 text-sm">{errors.role.message}</p>
                  )}
                </div>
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
                    placeholder="joao@restaurant.com"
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

              {/* Salary and Hire Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary" className="text-brand-white">
                    Salário (R$) *
                  </Label>
                  <Input
                    {...register('salary')}
                    id="salary"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                  {errors.salary && (
                    <p className="text-red-400 text-sm">{errors.salary.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hire_date" className="text-brand-white">
                    Data de Admissão
                  </Label>
                  <Input
                    {...register('hire_date')}
                    id="hire_date"
                    type="date"
                    disabled={isLoading}
                    className="bg-brand-black/50 border-brand-purple/20"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-brand-white">
                  Observações
                </Label>
                <textarea
                  {...register('notes')}
                  id="notes"
                  placeholder="Informações adicionais..."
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
                    : employee
                    ? 'Atualizar'
                    : 'Criar Colaborador'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
