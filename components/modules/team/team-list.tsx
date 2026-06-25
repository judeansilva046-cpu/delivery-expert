'use client'

import React from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/utils'
import { Trash2, Mail, Phone, Eye, AlertCircle, CheckCircle2, Clock } from 'lucide-react'

interface TeamListProps {
  employees: any[]
  onRefresh: () => void
}

export function TeamList({ employees, onRefresh }: TeamListProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isDeletingId, setIsDeletingId] = React.useState<string | null>(null)

  const handleDelete = async (employeeId: string) => {
    if (!confirm('Tem certeza? Esta ação não pode ser desfeita.')) return

    setIsDeletingId(employeeId)

    try {
      const { error } = await supabase
        .from('employees')
        .update({ status: 'inactive' })
        .eq('id', employeeId)

      if (error) throw error

      toast({
        title: 'Sucesso',
        description: 'Colaborador desativado',
      })

      onRefresh()
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      })
    } finally {
      setIsDeletingId(null)
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-semibold">
          <CheckCircle2 className="w-3 h-3" />
          Ativo
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-500/20 border border-gray-500/30 text-gray-400 text-xs font-semibold">
        <Clock className="w-3 h-3" />
        Inativo
      </span>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Grid */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-4">
        {employees.map((employee: any) => (
          <div
            key={employee.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-5 hover:border-brand-purple/20 transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-brand-white mb-1">
                  {employee.full_name}
                </h3>
                <p className="text-sm text-brand-purple mb-2">{employee.role || 'Não especificado'}</p>
                <div className="flex items-center gap-2">
                  {getStatusBadge(employee.status)}
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4 text-sm">
              {employee.email && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Mail className="w-4 h-4 text-brand-purple/60" />
                  <span>{employee.email}</span>
                </div>
              )}
              {employee.phone && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Phone className="w-4 h-4 text-brand-purple/60" />
                  <span>{employee.phone}</span>
                </div>
              )}
            </div>

            {/* Salary & Info */}
            {employee.salary && (
              <div className="mb-4 pb-4 border-t border-brand-purple/10">
                <p className="text-xs text-brand-gray mt-3">Salário: <span className="text-brand-white font-semibold">{formatCurrency(employee.salary)}</span></p>
                {employee.hire_date && (
                  <p className="text-xs text-brand-gray mt-1">Desde: <span className="text-brand-white">{new Date(employee.hire_date).toLocaleDateString('pt-BR')}</span></p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Link href={`/dashboard/team/${employee.id}`} className="flex-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Detalhes
                </Button>
              </Link>
              <Button
                onClick={() => handleDelete(employee.id)}
                disabled={isDeletingId === employee.id}
                variant="outline"
                size="sm"
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Stack */}
      <div className="md:hidden space-y-3">
        {employees.map((employee: any) => (
          <div
            key={employee.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-4"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-brand-white truncate">
                  {employee.full_name}
                </h3>
                <p className="text-xs text-brand-purple mt-0.5">{employee.role || 'Não especificado'}</p>
                <div className="mt-2">
                  {getStatusBadge(employee.status)}
                </div>
              </div>
            </div>

            {/* Contact & Salary */}
            <div className="space-y-2 mb-4 text-xs">
              {employee.email && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Mail className="w-3 h-3 text-brand-purple/60 flex-shrink-0" />
                  <span className="truncate">{employee.email}</span>
                </div>
              )}
              {employee.phone && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Phone className="w-3 h-3 text-brand-purple/60 flex-shrink-0" />
                  <span>{employee.phone}</span>
                </div>
              )}
              {employee.salary && (
                <p className="text-brand-gray">
                  Salário: <span className="text-brand-white font-semibold">{formatCurrency(employee.salary)}</span>
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Link href={`/dashboard/team/${employee.id}`} className="flex-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs gap-2"
                >
                  <Eye className="w-3 h-3" />
                  Ver
                </Button>
              </Link>
              <Button
                onClick={() => handleDelete(employee.id)}
                disabled={isDeletingId === employee.id}
                variant="outline"
                size="sm"
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
