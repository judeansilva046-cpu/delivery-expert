'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Recipe } from '@/types'
import { formatCurrency, formatPercentage } from '@/lib/utils'
import { Edit2, Trash2, Eye } from 'lucide-react'
import Link from 'next/link'

interface RecipesListProps {
  recipes: Recipe[]
  onEdit: (recipe: Recipe) => void
  onRefresh: () => void
}

export function RecipesList({ recipes, onEdit, onRefresh }: RecipesListProps) {
  return (
    <div className="space-y-4">
      {/* Grid view for desktop */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recipes.map((recipe) => (
          <Card
            key={recipe.id}
            className="bg-gradient-to-br from-brand-black/50 to-brand-black/30 border-brand-purple/10 hover:border-brand-purple/30 transition-all group"
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-lg text-brand-white mb-1">
                    {recipe.name}
                  </CardTitle>
                  {recipe.category && (
                    <p className="text-xs text-brand-purple">
                      {recipe.category}
                    </p>
                  )}
                </div>
                {recipe.image_url && (
                  <img
                    src={recipe.image_url}
                    alt={recipe.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-brand-purple/10 rounded-lg p-3">
                  <p className="text-xs text-brand-gray mb-1">Custo</p>
                  <p className="text-lg font-bold text-brand-white">
                    {formatCurrency(recipe.cost)}
                  </p>
                </div>

                <div className="bg-blue-500/10 rounded-lg p-3">
                  <p className="text-xs text-brand-gray mb-1">CMV</p>
                  <p className="text-lg font-bold text-brand-white">
                    {formatPercentage(recipe.cmv_percentage || 0)}
                  </p>
                </div>

                <div className="bg-green-500/10 rounded-lg p-3">
                  <p className="text-xs text-brand-gray mb-1">Rendimento</p>
                  <p className="text-lg font-bold text-brand-white">
                    {recipe.yield} porções
                  </p>
                </div>

                <div className="bg-orange-500/10 rounded-lg p-3">
                  <p className="text-xs text-brand-gray mb-1">Prep</p>
                  <p className="text-lg font-bold text-brand-white">
                    {recipe.prep_time_minutes || '-'} min
                  </p>
                </div>
              </div>

              {/* Description */}
              {recipe.description && (
                <p className="text-sm text-brand-gray line-clamp-2">
                  {recipe.description}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Link
                  href={`/dashboard/recipes/${recipe.id}`}
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full gap-2">
                    <Eye className="w-4 h-4" />
                    Detalhes
                  </Button>
                </Link>

                <Button
                  onClick={() => onEdit(recipe)}
                  variant="outline"
                  className="gap-2"
                  size="icon"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>

                <Button
                  onClick={() => {
                    // TODO: Implement delete with confirmation
                    console.log('Delete', recipe.id)
                  }}
                  variant="outline"
                  className="gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  size="icon"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table view for mobile */}
      <div className="md:hidden space-y-2">
        {recipes.map((recipe) => (
          <Card
            key={recipe.id}
            className="bg-brand-black/30 border-brand-purple/10"
          >
            <CardContent className="py-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-brand-white">
                      {recipe.name}
                    </p>
                    {recipe.category && (
                      <p className="text-xs text-brand-purple">
                        {recipe.category}
                      </p>
                    )}
                  </div>
                  <p className="text-sm font-bold text-brand-white">
                    {formatCurrency(recipe.cost)}
                  </p>
                </div>

                <div className="flex gap-2 justify-between text-xs text-brand-gray">
                  <span>CMV: {formatPercentage(recipe.cmv_percentage || 0)}</span>
                  <span>Prep: {recipe.prep_time_minutes || '-'} min</span>
                </div>

                <div className="flex gap-2">
                  <Link href={`/dashboard/recipes/${recipe.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Ver
                    </Button>
                  </Link>
                  <Button
                    onClick={() => onEdit(recipe)}
                    variant="outline"
                    size="sm"
                  >
                    Editar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
