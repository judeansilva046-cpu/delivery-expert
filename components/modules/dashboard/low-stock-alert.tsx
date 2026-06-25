'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'
import Link from 'next/link'

interface LowStockAlertProps {
  restaurantId: string
}

export function LowStockAlert({ restaurantId }: LowStockAlertProps) {
  const supabase = createClient()

  const { data: lowStockItems = [] } = useQuery({
    queryKey: ['low-stock-items', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, name, current_stock, minimum_stock')
        .eq('restaurant_id', restaurantId)
        .lte('current_stock', supabase.raw(`minimum_stock`))
        .limit(5)

      if (error) throw error
      return data || []
    },
  })

  return (
    <Card className="border-red-500/20 bg-red-500/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <CardTitle className="text-brand-white">Estoque Baixo</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {lowStockItems.length === 0 ? (
          <p className="text-sm text-brand-gray">✅ Todos os produtos estão em nível adequado</p>
        ) : (
          <>
            {lowStockItems.map((item: any) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-brand-white font-medium">{item.name}</p>
                  <p className="text-xs text-brand-gray">
                    Atual: {item.current_stock} / Mín: {item.minimum_stock}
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
