'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RecipesList } from '@/components/modules/recipes/recipes-list'
import { RecipeDialog } from '@/components/modules/recipes/recipe-dialog'
import { Plus, BookOpen, Loader2 } from 'lucide-react'

export default function RecipesPage() {
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createClient()
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [selectedRecipe, setSelectedRecipe] = React.useState<any>(null)

  // Fetch user profile
  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', user!.id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!user,
  })

  // Fetch recipes
  const { data: recipes = [], isLoading, refetch } = useQuery({
    queryKey: ['recipes', profile?.restaurant_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('restaurant_id', profile!.restaurant_id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    },
    enabled: !!profile?.restaurant_id,
  })

  const handleOpenDialog = (recipe?: any) => {
    setSelectedRecipe(recipe || null)
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedRecipe(null)
  }

  const handleSuccess = () => {
    refetch()
    handleCloseDialog()
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-8 h-8 text-brand-purple" />
            <h1 className="text-3xl font-bold text-brand-white">Ficha Técnica</h1>
          </div>
          <p className="text-brand-gray">
            Gerenciar receitas e cálculos de custo automático
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="btn-primary gap-2 w-full sm:w-auto"
        >
          <Plus className="w-5 h-5" />
          Nova Receita
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Total de Receitas</p>
            <p className="text-3xl font-bold text-brand-white">{recipes.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">CMV Médio</p>
            <p className="text-3xl font-bold text-brand-white">
              {recipes.length > 0
                ? (recipes.reduce((sum: number, r: any) => sum + (r.cmv_percentage || 0), 0) / recipes.length).toFixed(1)
                : '0'}
              %
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="pt-6">
            <p className="text-brand-gray text-sm mb-1">Custo Total</p>
            <p className="text-3xl font-bold text-brand-white">
              R$ {recipes.reduce((sum: number, r: any) => sum + (r.cost || 0), 0).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recipes List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
        </div>
      ) : recipes.length === 0 ? (
        <Card className="bg-brand-black/30 border-brand-purple/10">
          <CardContent className="py-12">
            <div className="text-center">
              <BookOpen className="w-12 h-12 text-brand-purple/30 mx-auto mb-4" />
              <p className="text-brand-gray mb-4">Nenhuma receita cadastrada</p>
              <Button
                onClick={() => handleOpenDialog()}
                className="btn-primary gap-2"
              >
                <Plus className="w-5 h-5" />
                Criar Primeira Receita
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <RecipesList
          recipes={recipes}
          onEdit={handleOpenDialog}
          onRefresh={refetch}
        />
      )}

      {/* Recipe Dialog */}
      <RecipeDialog
        open={isDialogOpen}
        onOpenChange={handleCloseDialog}
        recipe={selectedRecipe}
        onSuccess={handleSuccess}
        restaurantId={profile.restaurant_id}
      />
    </div>
  )
}
