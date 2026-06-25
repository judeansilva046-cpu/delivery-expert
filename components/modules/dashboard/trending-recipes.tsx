'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'

interface TrendingRecipesProps {
  restaurantId: string
}

export function TrendingRecipes({ restaurantId }: TrendingRecipesProps) {
  const supabase = createClient()

  const { data: recipes = [] } = useQuery({
    queryKey: ['trending-recipes', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('id, name, cost, cmv_percentage')
        .eq('restaurant_id', restaurantId)
        .order('cost', { ascending: false })
        .limit(10)

      if (error) throw error
      return data || []
    },
  })

  return (
    <Card className="border-brand-purple/10 bg-brand-black/30">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-purple" />
            <CardTitle className="text-brand-white">Principais Receitas</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-purple/10">
                <th className="text-left py-3 px-4 text-brand-gray font-medium">Receita</th>
                <th className="text-right py-3 px-4 text-brand-gray font-medium">Custo</th>
                <th className="text-right py-3 px-4 text-brand-gray font-medium">CMV</th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((recipe: any) => (
                <tr
                  key={recipe.id}
                  className="border-b border-brand-purple/5 hover:bg-brand-purple/5 transition-colors"
                >
                  <td className="py-3 px-4 text-brand-white font-medium">{recipe.name}</td>
                  <td className="py-3 px-4 text-right text-brand-white">
                    {formatCurrency(recipe.cost)}
                  </td>
                  <td className="py-3 px-4 text-right text-brand-gray">
                    {formatPercentage(recipe.cmv_percentage || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {recipes.length === 0 && (
          <div className="text-center py-8">
            <p className="text-brand-gray">Nenhuma receita cadastrada</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
