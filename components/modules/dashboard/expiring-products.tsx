'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

interface ExpiringProductsProps {
  restaurantId: string
}

export function ExpiringProducts({ restaurantId }: ExpiringProductsProps) {
  const supabase = createClient()

  const { data: expiringProducts = [] } = useQuery({
    queryKey: ['expiring-products', restaurantId],
    queryFn: async () => {
      const tenDaysFromNow = new Date()
      tenDaysFromNow.setDate(tenDaysFromNow.getDate() + 10)

      const { data, error } = await supabase
        .from('stock_batches')
        .select('*, ingredients(name)')
        .lte('expiry_date', tenDaysFromNow.toISOString().split('T')[0])
        .gt('expiry_date', new Date().toISOString().split('T')[0])
        .limit(5)

      if (error) throw error
      return data || []
    },
  })

  return (
    <Card className="border-orange-500/20 bg-orange-500/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-400" />
          <CardTitle className="text-brand-white">Próximos Vencimentos</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {expiringProducts.length === 0 ? (
          <p className="text-sm text-brand-gray">✅ Nenhum produto próximo do vencimento</p>
        ) : (
          <>
            {expiringProducts.map((product: any) => (
              <div key={product.id} className="flex items-center justify-between text-sm border-b border-brand-purple/10 pb-2">
                <div>
                  <p className="text-brand-white font-medium">
                    {product.ingredients?.name || 'Ingrediente'}
                  </p>
                  <p className="text-xs text-orange-400">
                    Vence em: {formatDate(product.expiry_date)}
                  </p>
                </div>
              </div>
            ))}
            <Link href="/dashboard/inventory" className="w-full">
              <Button variant="outline" className="w-full mt-4 text-sm">
                Ver Estoque
              </Button>
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  )
}
