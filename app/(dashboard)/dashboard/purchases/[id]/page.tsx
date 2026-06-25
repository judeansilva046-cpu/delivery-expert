'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PurchaseItemsList } from '@/components/modules/purchases/purchase-items-list'
import { AddPurchaseItemDialog } from '@/components/modules/purchases/add-purchase-item-dialog'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowLeft, Plus, Loader2, Truck, Building2 } from 'lucide-react'

export default function PurchaseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const purchaseId = params.id as string
  const supabase = createClient()
  const [isAddingItem, setIsAddingItem] = React.useState(false)

  // Fetch purchase
  const { data: purchase, isLoading: purchaseLoading, refetch: refetchPurchase } = useQuery({
    queryKey: ['purchase', purchaseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('*, suppliers(*)')
        .eq('id', purchaseId)
        .single()

      if (error) throw error
      return data
    },
  })

  // Fetch purchase items
  const { data: items = [], refetch: refetchItems } = useQuery({
    queryKey: ['purchase-items', purchaseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchase_items')
        .select('*, ingredients(name, unit)')
        .eq('purchase_id', purchaseId)

      if (error) throw error
      return data || []
    },
  })

  const handleItemAdded = () => {
    refetchItems()
    refetchPurchase()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400'
      case 'confirmed':
        return 'bg-blue-500/20 border-blue-500/30 text-blue-400'
      case 'received':
        return 'bg-green-500/20 border-green-500/30 text-green-400'
      case 'cancelled':
        return 'bg-red-500/20 border-red-500/30 text-red-400'
      default:
        return 'bg-gray-500/20 border-gray-500/30 text-gray-400'
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pendente',
      confirmed: 'Confirmado',
      received: 'Recebido',
      cancelled: 'Cancelado',
    }
    return labels[status] || 'Desconhecido'
  }

  if (purchaseLoading || !purchase) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  const totalItems = items.length
  const totalAmount = items.reduce((sum: number, item: any) => sum + (item.subtotal || 0), 0)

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
              Pedido #{purchase.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-brand-gray text-sm">{formatDate(purchase.created_at)}</p>
          </div>
          <div className={`ml-auto px-4 py-2 rounded-lg border font-semibold ${getStatusColor(purchase.status)}`}>
            {getStatusLabel(purchase.status)}
          </div>
        </div>
      </div>

      {/* Supplier Info */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-purple" />
            Fornecedor
          </CardTitle>
        </CardHeader>
        <CardContent>
          {purchase.suppliers ? (
            <div className="space-y-3">
              <div>
                <p className="text-brand-white text-lg font-semibold">
                  {purchase.suppliers.name}
                </p>
                {purchase.suppliers.email && (
                  <p className="text-brand-gray text-sm">📧 {purchase.suppliers.email}</p>
                )}
                {purchase.suppliers.phone && (
                  <p className="text-brand-gray text-sm">📱 {purchase.suppliers.phone}</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-brand-gray">Fornecedor não encontrado</p>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Itens do Pedido</p>
            <p className="text-3xl font-bold text-brand-white">{totalItems}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total Calculado</p>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(totalAmount)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Valor Pedido</p>
            <p className="text-2xl font-bold text-orange-400">
              {formatCurrency(purchase.total_amount)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Notes */}
      {purchase.notes && (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-2">Observações</p>
            <p className="text-brand-white">{purchase.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Purchase Items */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-brand-white">Itens do Pedido</CardTitle>
          <Button
            onClick={() => setIsAddingItem(true)}
            className="btn-primary gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Adicionar Item
          </Button>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-8">
              <Truck className="w-12 h-12 text-brand-gray/30 mx-auto mb-3" />
              <p className="text-brand-gray">Nenhum item adicionado ao pedido</p>
            </div>
          ) : (
            <PurchaseItemsList
              items={items}
              onRefresh={refetchItems}
              purchaseId={purchaseId}
            />
          )}
        </CardContent>
      </Card>

      {/* Add Item Dialog */}
      <AddPurchaseItemDialog
        open={isAddingItem}
        onOpenChange={setIsAddingItem}
        purchaseId={purchaseId}
        restaurantId={purchase.restaurant_id}
        onSuccess={handleItemAdded}
      />
    </div>
  )
}
