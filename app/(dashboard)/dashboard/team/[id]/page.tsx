'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { EmployeeDialog } from '@/components/modules/team/employee-dialog'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowLeft, Edit, Loader2, Mail, Phone, Calendar, DollarSign, Briefcase, CheckCircle2, Clock } from 'lucide-react'

export default function EmployeeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const employeeId = params.id as string
  const supabase = createClient()
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false)

  // Fetch employee
  const { data: employee, isLoading, refetch } = useQuery({
    queryKey: ['employee', employeeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('id', employeeId)
        .single()

      if (error) throw error
      return data
    },
  })

  // Fetch employee schedules (if available)
  const { data: schedules = [] } = useQuery({
    queryKey: ['employee-schedules', employeeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .eq('employee_id', employeeId)
        .order('date', { ascending: false })
        .limit(10)

      if (error) throw error
      return data || []
    },
  })

  if (isLoading || !employee) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return (
        <span className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-semibold">
          Ativo
        </span>
      )
    }
    return (
      <span className="px-3 py-1 rounded-full bg-gray-500/20 border border-gray-500/30 text-gray-400 text-sm font-semibold">
        Inativo
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-brand-purple/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-brand-gray" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-brand-white">
              {employee.full_name}
            </h1>
            <p className="text-brand-gray text-sm mt-1">{getStatusBadge(employee.status)}</p>
          </div>
        </div>
        <Button
          onClick={() => setIsEditDialogOpen(true)}
          className="btn-primary gap-2"
        >
          <Edit className="w-4 h-4" />
          Editar
        </Button>
      </div>

      {/* Main Info */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-brand-purple" />
            Informações Profissionais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-brand-gray text-sm mb-1">Cargo</p>
              <p className="text-brand-white text-lg font-medium">{employee.role}</p>
            </div>

            {employee.hire_date && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Data de Admissão
                </p>
                <p className="text-brand-white text-lg font-medium">
                  {formatDate(employee.hire_date)}
                </p>
              </div>
            )}

            {employee.salary && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Salário Mensal
                </p>
                <p className="text-brand-white text-lg font-medium">
                  {formatCurrency(employee.salary)}
                </p>
              </div>
            )}
          </div>

          {employee.notes && (
            <div className="mt-6 pt-6 border-t border-brand-purple/10">
              <p className="text-brand-gray text-sm mb-2">Observações</p>
              <p className="text-brand-white">{employee.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white">Informações de Contato</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {employee.email && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </p>
                <p className="text-brand-white text-lg font-medium">{employee.email}</p>
              </div>
            )}

            {employee.phone && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefone
                </p>
                <p className="text-brand-white text-lg font-medium">{employee.phone}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Schedules */}
      {schedules.length > 0 && (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardHeader>
            <CardTitle className="text-brand-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-purple" />
              Últimas Escalas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schedules.map((schedule: any) => (
                <div
                  key={schedule.id}
                  className="p-3 bg-brand-black/20 rounded-lg border border-brand-purple/10"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-brand-white font-medium">
                        {formatDate(schedule.date)}
                      </p>
                      {schedule.shift && (
                        <p className="text-brand-gray text-xs mt-1">
                          Turno: {schedule.shift}
                        </p>
                      )}
                    </div>
                    <span className="text-brand-purple text-sm font-semibold">
                      {schedule.status || 'Escalado'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <EmployeeDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        employee={employee}
        restaurantId={employee.restaurant_id}
        onSuccess={() => {
          setIsEditDialogOpen(false)
          refetch()
        }}
      />
    </div>
  )
}
