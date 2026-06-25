'use client'

import React from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Trash2, Mail, Phone, MapPin, Edit, Eye, AlertCircle, CheckCircle2 } from 'lucide-react'

interface SuppliersListProps {
  suppliers: any[]
  onRefresh: () => void
}

export function SuppliersList({ suppliers, onRefresh }: SuppliersListProps) {
  const supabase = createClient()
  const { toast } = useToast()
  const [isDeletingId, setIsDeletingId] = React.useState<string | null>(null)

  const handleDelete = async (supplierId: string) => {
    if (!confirm('Tem certeza? Esta ação não pode ser desfeita.')) return

    setIsDeletingId(supplierId)

    try {
      const { error } = await supabase
        .from('suppliers')
        .update({ is_active: false })
        .eq('id', supplierId)

      if (error) throw error

      toast({
        title: 'Sucesso',
        description: 'Fornecedor desativado',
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

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-semibold">
          <CheckCircle2 className="w-3 h-3" />
          Ativo
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-500/20 border border-gray-500/30 text-gray-400 text-xs font-semibold">
        <AlertCircle className="w-3 h-3" />
        Inativo
      </span>
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop Grid */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-4">
        {suppliers.map((supplier: any) => (
          <div
            key={supplier.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-5 hover:border-brand-purple/20 transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-brand-white mb-1">
                  {supplier.name}
                </h3>
                <div className="flex items-center gap-2">
                  {getStatusBadge(supplier.is_active)}
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4 text-sm">
              {supplier.email && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Mail className="w-4 h-4 text-brand-purple/60" />
                  <span>{supplier.email}</span>
                </div>
              )}
              {supplier.phone && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Phone className="w-4 h-4 text-brand-purple/60" />
                  <span>{supplier.phone}</span>
                </div>
              )}
              {supplier.address && (
                <div className="flex items-start gap-2 text-brand-gray">
                  <MapPin className="w-4 h-4 text-brand-purple/60 flex-shrink-0 mt-0.5" />
                  <span>{supplier.address}</span>
                </div>
              )}
            </div>

            {/* Additional Info */}
            {supplier.cnpj && (
              <div className="mb-4 pb-4 border-t border-brand-purple/10">
                <p className="text-xs text-brand-gray mt-3">CNPJ: {supplier.cnpj}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <Link href={`/dashboard/suppliers/${supplier.id}`} className="flex-1">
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
                onClick={() => handleDelete(supplier.id)}
                disabled={isDeletingId === supplier.id}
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
        {suppliers.map((supplier: any) => (
          <div
            key={supplier.id}
            className="bg-brand-black/30 border border-brand-purple/10 rounded-lg p-4"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-brand-white truncate">
                  {supplier.name}
                </h3>
                <div className="mt-1">
                  {getStatusBadge(supplier.is_active)}
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4 text-xs">
              {supplier.email && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Mail className="w-3 h-3 text-brand-purple/60 flex-shrink-0" />
                  <span className="truncate">{supplier.email}</span>
                </div>
              )}
              {supplier.phone && (
                <div className="flex items-center gap-2 text-brand-gray">
                  <Phone className="w-3 h-3 text-brand-purple/60 flex-shrink-0" />
                  <span>{supplier.phone}</span>
                </div>
              )}
              {supplier.address && (
                <div className="flex items-start gap-2 text-brand-gray">
                  <MapPin className="w-3 h-3 text-brand-purple/60 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{supplier.address}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Link href={`/dashboard/suppliers/${supplier.id}`} className="flex-1">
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
                onClick={() => handleDelete(supplier.id)}
                disabled={isDeletingId === supplier.id}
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
