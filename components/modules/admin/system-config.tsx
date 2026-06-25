'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, AlertCircle, Settings } from 'lucide-react'

export function SystemConfig() {
  const supabase = createClient()
  const queryClient = useQueryClient()

  // Fetch system settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['system-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .single()

      if (error) {
        // Return defaults if not found
        return {
          max_restaurants_free: 1,
          max_restaurants_pro: 3,
          max_restaurants_enterprise: 999,
          max_users_free: 5,
          max_users_pro: 20,
          max_users_enterprise: 999,
          stripe_enabled: true,
          maintenance_mode: false,
          maintenance_message: '',
          api_rate_limit: 1000,
          registration_enabled: true,
        }
      }

      return data
    },
  })

  const [formData, setFormData] = useState(
    settings || {
      max_restaurants_free: 1,
      max_restaurants_pro: 3,
      max_restaurants_enterprise: 999,
      max_users_free: 5,
      max_users_pro: 20,
      max_users_enterprise: 999,
      stripe_enabled: true,
      maintenance_mode: false,
      maintenance_message: '',
      api_rate_limit: 1000,
      registration_enabled: true,
    }
  )

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from('system_settings')
        .upsert(data)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Configurações do sistema atualizadas!')
      queryClient.invalidateQueries({ queryKey: ['system-settings'] })
    },
    onError: () => {
      toast.error('Erro ao atualizar configurações')
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Maintenance Mode */}
      <Card className="border-yellow-500/20 bg-yellow-500/5">
        <CardHeader>
          <CardTitle className="text-yellow-400 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Modo Manutenção
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-brand-purple/10">
            <input
              type="checkbox"
              checked={formData.maintenance_mode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  maintenance_mode: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-brand-purple/20 bg-brand-black/50"
            />
            <span className="text-brand-white">Ativar modo manutenção</span>
          </label>

          {formData.maintenance_mode && (
            <div className="space-y-2">
              <Label className="text-brand-white text-sm">Mensagem de Manutenção</Label>
              <textarea
                value={formData.maintenance_message}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maintenance_message: e.target.value,
                  })
                }
                className="w-full p-3 bg-brand-black/50 border border-brand-purple/20 rounded text-brand-white text-sm placeholder:text-brand-gray/50 h-24"
                placeholder="Descreva o motivo da manutenção..."
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plan Limits */}
      <Card className="bg-brand-black/20 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Limites de Planos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Free Plan */}
          <div className="space-y-3">
            <h3 className="text-brand-white font-semibold">Plano Free</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-brand-gray text-xs">Máx. Restaurantes</Label>
                <Input
                  type="number"
                  value={formData.max_restaurants_free}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_restaurants_free: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
              <div>
                <Label className="text-brand-gray text-xs">Máx. Usuários</Label>
                <Input
                  type="number"
                  value={formData.max_users_free}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_users_free: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
            </div>
          </div>

          {/* Pro Plan */}
          <div className="space-y-3 pt-4 border-t border-brand-purple/10">
            <h3 className="text-brand-white font-semibold">Plano Pro</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-brand-gray text-xs">Máx. Restaurantes</Label>
                <Input
                  type="number"
                  value={formData.max_restaurants_pro}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_restaurants_pro: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
              <div>
                <Label className="text-brand-gray text-xs">Máx. Usuários</Label>
                <Input
                  type="number"
                  value={formData.max_users_pro}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_users_pro: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
            </div>
          </div>

          {/* Enterprise Plan */}
          <div className="space-y-3 pt-4 border-t border-brand-purple/10">
            <h3 className="text-brand-white font-semibold">Plano Enterprise</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-brand-gray text-xs">Máx. Restaurantes</Label>
                <Input
                  type="number"
                  value={formData.max_restaurants_enterprise}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_restaurants_enterprise: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
              <div>
                <Label className="text-brand-gray text-xs">Máx. Usuários</Label>
                <Input
                  type="number"
                  value={formData.max_users_enterprise}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_users_enterprise: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Settings */}
      <Card className="bg-brand-black/20 border-brand-purple/10">
        <CardHeader>
          <CardTitle className="text-brand-white">Configurações de API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-brand-white text-sm">Rate Limit (req/hora)</Label>
            <Input
              type="number"
              value={formData.api_rate_limit}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  api_rate_limit: parseInt(e.target.value),
                })
              }
              className="mt-2 bg-brand-black/50 border-brand-purple/20 text-brand-white"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-brand-purple/10">
            <input
              type="checkbox"
              checked={formData.registration_enabled}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  registration_enabled: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-brand-purple/20 bg-brand-black/50"
            />
            <span className="text-brand-white">Permitir novo registro</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-brand-purple/10">
            <input
              type="checkbox"
              checked={formData.stripe_enabled}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  stripe_enabled: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-brand-purple/20 bg-brand-black/50"
            />
            <span className="text-brand-white">Stripe Habilitado</span>
          </label>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-4 border-t border-brand-purple/10">
        <Button variant="outline">Cancelar</Button>
        <Button
          className="btn-primary"
          onClick={() => updateMutation.mutate(formData)}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar Configurações
        </Button>
      </div>
    </div>
  )
}
