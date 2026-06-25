'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TeamList } from '@/components/modules/team/team-list'
import { EmployeeDialog } from '@/components/modules/team/employee-dialog'
import { formatCurrency } from '@/lib/utils'
import { Loader2, Plus, Users, DollarSign, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function TeamPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [restaurantId, setRestaurantId] = React.useState<string>('')

  // Get restaurant ID
  React.useEffect(() => {
    if (user?.user_metadata?.restaurant_id) {
      setRestaurantId(user.user_metadata.restaurant_id)
    }
  }, [user])

  // Fetch employees
  const { data: employees = [], isLoading, refetch } = useQuery({
    queryKey: ['employees', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!restaurantId,
  })

  // Fetch team stats
  const { data: teamStats } = useQuery({
    queryKey: ['team-stats', restaurantId],
    queryFn: async () => {
      const { data: emps, error } = await supabase
        .from('employees')
        .select('id, status, salary, role')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const stats = {
        total: emps.length,
        active: emps.filter((e: any) => e.status === 'active').length,
        inactive: emps.filter((e: any) => e.status === 'inactive').length,
        totalSalaries: emps.reduce((sum: number, e: any) => sum + (e.salary || 0), 0),
        byRole: {} as Record<string, number>,
      }

      emps.forEach((emp: any) => {
        const role = emp.role || 'Não especificado'
        stats.byRole[role] = (stats.byRole[role] || 0) + 1
      })

      return stats
    },
    enabled: !!restaurantId,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-white">Equipe</h1>
          <p className="text-brand-gray text-sm mt-1">Gerencie seus colaboradores e escalas</p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="btn-primary gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Colaborador
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Colaboradores</p>
            <p className="text-3xl font-bold text-brand-white">{teamStats?.total || 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Ativos</p>
                <p className="text-3xl font-bold text-green-400">{teamStats?.active || 0}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Folha de Pagamento</p>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(teamStats?.totalSalaries || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Inativos</p>
            <p className="text-3xl font-bold text-orange-400">{teamStats?.inactive || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Team List */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-purple" />
            Lista de Colaboradores
          </CardTitle>
        </CardHeader>
        <CardContent>
          {employees.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
              <p className="text-brand-gray">Nenhum colaborador cadastrado</p>
              <p className="text-brand-gray/60 text-sm mt-1">Adicione seu primeiro colaborador para começar</p>
            </div>
          ) : (
            <TeamList
              employees={employees}
              onRefresh={() => refetch()}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <EmployeeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        restaurantId={restaurantId}
        onSuccess={() => {
          setIsDialogOpen(false)
          refetch()
        }}
      />
    </div>
  )
}
