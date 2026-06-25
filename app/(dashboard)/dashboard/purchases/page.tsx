'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PurchasesList } from '@/components/modules/purchases/purchases-list'
import { PurchaseDialog } from '@/components/modules/purchases/purchase-dialog'
import { Plus, ShoppingCart, Loader2, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default function PurchasesPage() {
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createClient()
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [selectedPurchase, setSelectedPurchase] = React.useState<any>(null)

  // Fetch user profile
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  // Fetch purchases
  const { data: purchases = [], isLoading, refetch } = useQuery({
    queryKey: ['purchases', profile?.restaurant_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('*, suppliers(name, email, phone)')
        .eq('restaurant_id', profile!.restaurant_id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!profile?.restaurant_id,
  })

  // Calculate stats
  const stats = React.useMemo(() => {
    const total = purchases.length
    const pending = purchases.filter(
      (p: any) => p.status === 'pending' || p.status === 'confirmed'
    ).length
    const received = purchases.filter((p: any) => p.status === 'received').length
    const totalAmount = purchases.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0)
    const pendingAmount = purchases
      .filter((p: any) => p.status !== 'received')
      .reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0)

    return { total, pending, received, totalAmount, pendingAmount }
  }, [purchases])

  const handleOpenDialog = (purchase?: any) => {
    setSelectedPurchase(purchase || null)
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedPurchase(null)
  }

  const handleSuccess = () => {
    refetch()
    handleCloseDialog()
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <ShoppingCart className="w-8 h-8 text-brand-purple" />
            <h1 className="text-3xl font-bold text-brand-white">Compras</h1>
          </div>
          <p className="text-brand-gray">
            Gerenciar pedidos de compra e recebimentos
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="btn-primary gap-2 w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          Novo Pedido
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Pedidos</p>
            <p className="text-3xl font-bold text-brand-white">{stats.total}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Pendentes</p>
                <p className="text-3xl font-bold text-blue-400">{stats.pending}</p>
              </div>
              <Clock className="w-5 h-5 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-brand-gray text-sm mb-1">Recebidos</p>
                <p className="text-3xl font-bold text-green-400">{stats.received}</p>
              </div>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Valor Pendente</p>
            <p className="text-2xl font-bold text-orange-400">
              {formatCurrency(stats.pendingAmount)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Valor Total</p>
            <p className="text-2xl font-bold text-purple-400">
              {formatCurrency(stats.totalAmount)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Purchases List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
        </div>
      ) : purchases.length === 0 ? (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardContent className="py-12">
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 text-brand-purple/30 mx-auto mb-4" />
              <p className="text-brand-gray mb-4">Nenhum pedido cadastrado</p>
              <Button
                onClick={() => handleOpenDialog()}
                className="btn-primary gap-2"
              >
                <Plus className="w-5 h-5" />
                Criar Primeiro Pedido
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <PurchasesList
          purchases={purchases}
          onEdit={handleOpenDialog}
          onRefresh={refetch}
        />
      )}

      {/* Purchase Dialog */}
      <PurchaseDialog
        open={isDialogOpen}
        onOpenChange={handleCloseDialog}
        purchase={selectedPurchase}
        onSuccess={handleSuccess}
        restaurantId={profile.restaurant_id}
      />
    </div>
  )
}
