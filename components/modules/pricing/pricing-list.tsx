'use client'

import React, { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatPercentage } from '@/lib/utils'
import { Loader2, Search, ChevronLeft, ChevronRight } from 'lucide-react'

interface PricingListProps {
  restaurantId: string
}

export function PricingList({ restaurantId }: PricingListProps) {
  const supabase = createClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const itemsPerPage = 10

  // Fetch recipes with pricing data
  const { data: recipes = [], isLoading } = useQuery({
    queryKey: ['recipes-pricing', restaurantId, search],
    queryFn: async () => {
      let query = supabase
        .from('recipes')
        .select('id, name, cost, cmv_percentage, final_weight')
        .eq('restaurant_id', restaurantId)

      if (search) {
        query = query.ilike('name', `%${search}%`)
      }

      const { data, error } = await query.order('name')
      if (error) throw error
      return data || []
    },
    enabled: !!restaurantId,
  })

  // Pagination
  const paginatedRecipes = useMemo(() => {
    const start = page * itemsPerPage
    return recipes.slice(start, start + itemsPerPage)
  }, [recipes, page])

  const totalPages = Math.ceil(recipes.length / itemsPerPage)

  // Calculate suggested price and profit
  const calculatePricing = (cost: number, cmv: number) => {
    const desiredMargin = 30 // Default 30% margin
    const suggestedPrice = cost / (1 - desiredMargin / 100)
    const profitMargin = ((suggestedPrice - cost) / suggestedPrice) * 100

    return {
      suggestedPrice,
      profitMargin,
      profit: suggestedPrice - cost,
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-brand-gray" />
        <Input
          placeholder="Buscar receita..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
          className="pl-10 bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
        />
      </div>

      {/* Table */}
      <Card className="bg-brand-black/30 border-brand-purple/10 overflow-hidden">
        <CardHeader>
          <CardTitle className="text-brand-white">Receitas & Precificação</CardTitle>
        </CardHeader>
        <CardContent>
          {recipes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-brand-gray">Nenhuma receita encontrada</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-brand-purple/10">
                      <th className="text-left py-3 px-4 text-brand-gray font-semibold">Nome</th>
                      <th className="text-right py-3 px-4 text-brand-gray font-semibold">Custo</th>
                      <th className="text-right py-3 px-4 text-brand-gray font-semibold">Preço Sugerido</th>
                      <th className="text-right py-3 px-4 text-brand-gray font-semibold">Margem</th>
                      <th className="text-right py-3 px-4 text-brand-gray font-semibold">Lucro Est.</th>
                      <th className="text-center py-3 px-4 text-brand-gray font-semibold">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRecipes.map((recipe: any) => {
                      const pricing = calculatePricing(recipe.cost, recipe.cmv_percentage)
                      return (
                        <tr key={recipe.id} className="border-b border-brand-purple/5 hover:bg-brand-purple/5">
                          <td className="py-3 px-4 text-brand-white font-medium">{recipe.name}</td>
                          <td className="text-right py-3 px-4 text-brand-gray">
                            {formatCurrency(recipe.cost)}
                          </td>
                          <td className="text-right py-3 px-4 text-brand-white font-semibold">
                            {formatCurrency(pricing.suggestedPrice)}
                          </td>
                          <td className="text-right py-3 px-4 text-blue-400">
                            {formatPercentage(pricing.profitMargin)}
                          </td>
                          <td className="text-right py-3 px-4 text-green-400">
                            {formatCurrency(pricing.profit)}
                          </td>
                          <td className="text-center py-3 px-4">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-brand-purple hover:text-brand-purple-light"
                            >
                              Ver
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-brand-purple/10">
                  <p className="text-brand-gray text-sm">
                    Página {page + 1} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setPage(Math.max(0, page - 1))}
                      disabled={page === 0}
                      size="sm"
                      variant="outline"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                      disabled={page === totalPages - 1}
                      size="sm"
                      variant="outline"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
