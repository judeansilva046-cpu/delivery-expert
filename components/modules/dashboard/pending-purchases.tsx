'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'

interface PendingPurchasesProps {
  restaurantId: string
}

export function PendingPurchases({ restaurantId }: PendingPurchasesProps) {
  const supabase = createClient()

  const { data: purchases = [] } = useQuery({
    queryKey: ['pending-purchases-list', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('*, suppliers(name)')
        .eq('restaurant_id', restaurantId)
        .neq('status', 'received')
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) throw error
      return data || []
    },
  })

  return (
    <Card className="border-yellow-500/20 bg-yellow-500/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-yellow-400" />
          <CardTitle className="text-brand-white">Compras Pendentes</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {purchases.length === 0 ? (
          <p className="text-sm text-brand-gray">✅ Nenhuma compra pendente</p>
        ) : (
          <>
            {purchases.map((purchase: any) => (
              <div key={purchase.id} className="flex items-center justify-between text-sm border-b border-brand-purple/10 pb-2">
                <div>
                  <p className="text-brand-white font-medium">
                    {purchase.suppliers?.name || 'Fornecedor'}
                  </p>
                  <p className="text-xs text-brand-gray capitalize">{purchase.status}</p>
                </div>
                <p className="text-brand-purple font-semibold">
                  {formatCurrency(purchase.total_amount)}
                </p>
              </div>
            ))}
            <Link href="/dashboard/purchases" className="w-full">
              <Button variant="outline" className="w-full mt-4 text-sm">
                Ver Compras
              </Button>
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  )
}
