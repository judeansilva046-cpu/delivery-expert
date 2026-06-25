'use client'

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PricingList } from '@/components/modules/pricing/pricing-list'
import { PricingPlans } from '@/components/modules/pricing/pricing-plans'
import { PricingFAQ } from '@/components/modules/pricing/pricing-faq'
import { Loader2, TrendingUp, DollarSign } from 'lucide-react'

export default function PricingPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [view, setView] = useState<'calculator' | 'plans'>('calculator')
  const [restaurantId, setRestaurantId] = useState<string>('')

  React.useEffect(() => {
    if (user?.user_metadata?.restaurant_id) {
      setRestaurantId(user.user_metadata.restaurant_id)
    }
  }, [user])

  // Fetch pricing summary
  const { data: summary } = useQuery({
    queryKey: ['pricing-summary', restaurantId],
    queryFn: async () => {
      const { data: recipes } = await supabase
        .from('recipes')
        .select('id, name, cost, cmv_percentage')
        .eq('restaurant_id', restaurantId)

      const avgCMV = recipes
        ? recipes.reduce((sum: number, r: any) => sum + (r.cmv_percentage || 0), 0) / recipes.length
        : 0

      return {
        totalRecipes: recipes?.length || 0,
        avgCMV: avgCMV.toFixed(1),
      }
    },
    enabled: !!restaurantId,
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-brand-white">Precificação</h1>
        <p className="text-brand-gray text-sm mt-1">Gerencie preços e margens de lucro</p>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2">
        <Button
          onClick={() => setView('calculator')}
          variant={view === 'calculator' ? 'default' : 'outline'}
          className={view === 'calculator' ? 'btn-primary' : ''}
        >
          <DollarSign className="w-4 h-4 mr-2" />
          Calculadora
        </Button>
        <Button
          onClick={() => setView('plans')}
          variant={view === 'plans' ? 'default' : 'outline'}
          className={view === 'plans' ? 'btn-primary' : ''}
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Planos & FAQ
        </Button>
      </div>

      {view === 'calculator' && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
              <CardContent className="pt-6">
                <p className="text-brand-gray text-sm mb-2">Total de Receitas</p>
                <p className="text-3xl font-bold text-brand-white">{summary?.totalRecipes || 0}</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
              <CardContent className="pt-6">
                <p className="text-brand-gray text-sm mb-2">CMV Médio</p>
                <p className="text-3xl font-bold text-blue-400">{summary?.avgCMV || '0'}%</p>
              </CardContent>
            </Card>
          </div>

          {/* Pricing Calculator */}
          {restaurantId && <PricingList restaurantId={restaurantId} />}
        </>
      )}

      {view === 'plans' && (
        <>
          <PricingPlans />
          <PricingFAQ />
        </>
      )}
    </div>
  )
}
