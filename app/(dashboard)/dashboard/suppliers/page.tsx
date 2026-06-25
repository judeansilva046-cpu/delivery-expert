'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SuppliersList } from '@/components/modules/suppliers/suppliers-list'
import { SupplierDialog } from '@/components/modules/suppliers/supplier-dialog'
import { formatCurrency } from '@/lib/utils'
import { Loader2, Plus, Building2, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function SuppliersPage() {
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

  // Fetch suppliers
  const { data: suppliers = [], isLoading: suppliersLoading, refetch } = useQuery({
    queryKey: ['suppliers', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!restaurantId,
  })

  // Fetch purchase stats
  const { data: purchaseStats } = useQuery({
    queryKey: ['supplier-stats', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, total_amount, supplier_id, status')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const stats = {
        totalSuppliers: 0,
        activeSuppliers: 0,
        totalSpent: 0,
        totalOrders: 0,
      }

      data?.forEach((purchase: any) => {
        stats.totalOrders++
        stats.totalSpent += purchase.total_amount || 0
      })

      return stats
    },
    enabled: !!restaurantId,
  })

  if (suppliersLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  const activeSuppliers = suppliers.filter((s: any) => s.is_active).length
  const totalSuppliers = suppliers.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-white">Fornecedores</h1>
          <p className="text-brand-gray text-sm mt-1">Gerencie seus fornecedores e histórico de compras</p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="btn-primary gap-2"
        >
          <Plus className="w-4 h-4" />
          Novo Fornecedor
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Fornecedores</p>
            <p className="text-3xl font-bold text-brand-white">{totalSuppliers}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Fornecedores Ativos</p>
                <p className="text-3xl font-bold text-green-400">{activeSuppliers}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500/30" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total Gasto</p>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(purchaseStats?.totalSpent || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Pedidos</p>
            <p className="text-3xl font-bold text-orange-400">{purchaseStats?.totalOrders || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Suppliers List */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-purple" />
            Lista de Fornecedores
          </CardTitle>
        </CardHeader>
        <CardContent>
          {suppliers.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
              <p className="text-brand-gray">Nenhum fornecedor cadastrado</p>
              <p className="text-brand-gray/60 text-sm mt-1">Crie seu primeiro fornecedor para começar</p>
            </div>
          ) : (
            <SuppliersList
              suppliers={suppliers}
              onRefresh={() => refetch()}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <SupplierDialog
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
