'use client'

import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SupplierPurchaseHistory } from '@/components/modules/suppliers/supplier-purchase-history'
import { SupplierDialog } from '@/components/modules/suppliers/supplier-dialog'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ArrowLeft, Edit, Loader2, Mail, Phone, MapPin, Building2, TrendingUp } from 'lucide-react'

export default function SupplierDetailPage() {
  const params = useParams()
  const router = useRouter()
  const supplierId = params.id as string
  const supabase = createClient()
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false)

  // Fetch supplier
  const { data: supplier, isLoading: supplierLoading, refetch: refetchSupplier } = useQuery({
    queryKey: ['supplier', supplierId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .eq('id', supplierId)
        .single()

      if (error) throw error
      return data
    },
  })

  // Fetch purchases from this supplier
  const { data: purchases = [] } = useQuery({
    queryKey: ['supplier-purchases', supplierId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('id, total_amount, status, created_at, purchase_items(count)')
        .eq('supplier_id', supplierId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
  })

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-400'
      case 'confirmed':
        return 'text-blue-400'
      case 'received':
        return 'text-green-400'
      case 'cancelled':
        return 'text-red-400'
      default:
        return 'text-gray-400'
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

  if (supplierLoading || !supplier) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  const totalSpent = purchases.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0)
  const totalOrders = purchases.length
  const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0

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
              {supplier.name}
            </h1>
            <p className="text-brand-gray text-sm mt-1">{getStatusBadge(supplier.is_active)}</p>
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

      {/* Contact Information */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-purple" />
            Informações de Contato
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {supplier.email && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </p>
                <p className="text-brand-white text-lg font-medium">{supplier.email}</p>
              </div>
            )}

            {supplier.phone && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefone
                </p>
                <p className="text-brand-white text-lg font-medium">{supplier.phone}</p>
              </div>
            )}

            {supplier.cnpj && (
              <div>
                <p className="text-brand-gray text-sm mb-1">CNPJ</p>
                <p className="text-brand-white text-lg font-medium">{supplier.cnpj}</p>
              </div>
            )}

            {supplier.address && (
              <div>
                <p className="text-brand-gray text-sm mb-1 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Endereço
                </p>
                <p className="text-brand-white text-lg font-medium">{supplier.address}</p>
              </div>
            )}
          </div>

          {supplier.notes && (
            <div className="mt-6 pt-6 border-t border-brand-purple/10">
              <p className="text-brand-gray text-sm mb-2">Observações</p>
              <p className="text-brand-white">{supplier.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total Gasto</p>
            <p className="text-3xl font-bold text-blue-400">
              {formatCurrency(totalSpent)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Pedidos</p>
            <p className="text-3xl font-bold text-orange-400">{totalOrders}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Ticket Médio</p>
            <p className="text-3xl font-bold text-brand-purple">
              {formatCurrency(averageOrderValue)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Purchase History */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-purple" />
            Histórico de Compras
          </CardTitle>
        </CardHeader>
        <CardContent>
          {purchases.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-brand-gray">Nenhuma compra realizada a este fornecedor</p>
            </div>
          ) : (
            <SupplierPurchaseHistory purchases={purchases} />
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <SupplierDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        supplier={supplier}
        restaurantId={supplier.restaurant_id}
        onSuccess={() => {
          setIsEditDialogOpen(false)
          refetchSupplier()
        }}
      />
    </div>
  )
}
