'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Loader2, Bell, AlertCircle, TrendingUp, Users, Package } from 'lucide-react'

interface SettingsNotificationsProps {
  restaurantId: string
}

export function SettingsNotifications({ restaurantId }: SettingsNotificationsProps) {
  const supabase = createClient()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch notification settings
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notification-settings', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notification_settings')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .single()

      if (error) {
        // Return defaults if not found
        return {
          stock_alerts: true,
          expiry_alerts: true,
          purchase_alerts: true,
          finance_alerts: true,
          team_alerts: true,
          recipe_alerts: false,
          alert_time: '08:00',
        }
      }

      return data
    },
    enabled: !!restaurantId,
  })

  const [formData, setFormData] = useState({
    stock_alerts: notifications?.stock_alerts ?? true,
    expiry_alerts: notifications?.expiry_alerts ?? true,
    purchase_alerts: notifications?.purchase_alerts ?? true,
    finance_alerts: notifications?.finance_alerts ?? true,
    team_alerts: notifications?.team_alerts ?? true,
    recipe_alerts: notifications?.recipe_alerts ?? false,
    alert_time: notifications?.alert_time ?? '08:00',
  })

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from('notification_settings')
        .upsert({
          restaurant_id: restaurantId,
          ...data,
          updated_at: new Date().toISOString(),
        })

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Notificações atualizadas!')
      queryClient.invalidateQueries({ queryKey: ['notification-settings', restaurantId] })
    },
    onError: () => {
      toast.error('Erro ao atualizar notificações')
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
      </div>
    )
  }

  const alertTypes = [
    {
      key: 'stock_alerts',
      label: 'Alertas de Estoque',
      description: 'Notificações quando o estoque atinge o mínimo',
      icon: Package,
    },
    {
      key: 'expiry_alerts',
      label: 'Alertas de Validade',
      description: 'Notificações de produtos vencendo em breve',
      icon: AlertCircle,
    },
    {
      key: 'purchase_alerts',
      label: 'Alertas de Compras',
      description: 'Notificações sobre pedidos e compras',
      icon: TrendingUp,
    },
    {
      key: 'finance_alerts',
      label: 'Alertas Financeiros',
      description: 'Notificações de transações e movimentações',
      icon: Bell,
    },
    {
      key: 'team_alerts',
      label: 'Alertas de Equipe',
      description: 'Notificações sobre atividades da equipe',
      icon: Users,
    },
    {
      key: 'recipe_alerts',
      label: 'Alertas de Receitas',
      description: 'Notificações sobre atualizações em receitas',
      icon: Bell,
    },
  ]

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        updateMutation.mutate(formData)
      }}
      className="space-y-6"
    >
      {/* Alert Types */}
      <div className="space-y-3">
        <h3 className="text-brand-white font-semibold text-lg">Tipos de Notificações</h3>

        {alertTypes.map((alert) => {
          const Icon = alert.icon
          const key = alert.key as keyof typeof formData

          return (
            <div
              key={alert.key}
              className="flex items-start gap-4 p-3 rounded border border-brand-purple/10 hover:bg-brand-purple/5 transition-colors"
            >
              <input
                type="checkbox"
                id={alert.key}
                checked={formData[key]}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    [key]: e.target.checked,
                  })
                }
                className="w-5 h-5 rounded border-brand-purple/20 bg-brand-black/50 mt-0.5"
              />

              <div className="flex-1">
                <label
                  htmlFor={alert.key}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-brand-purple" />
                  <span className="text-brand-white font-medium">{alert.label}</span>
                </label>
                <p className="text-brand-gray text-sm mt-1 ml-6">{alert.description}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alert Time */}
      <div className="space-y-3 pt-4 border-t border-brand-purple/10">
        <h3 className="text-brand-white font-semibold">Agendamento</h3>

        <div className="space-y-2">
          <Label htmlFor="alert_time" className="text-brand-white">
            Horário para Alertas Diários
          </Label>
          <Input
            id="alert_time"
            type="time"
            value={formData.alert_time}
            onChange={(e) =>
              setFormData({
                ...formData,
                alert_time: e.target.value,
              })
            }
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white"
          />
          <p className="text-brand-gray text-xs">
            Horário em que você receberá o resumo diário de notificações
          </p>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3 pt-4 border-t border-brand-purple/10">
        <Button variant="outline">Cancelar</Button>
        <Button
          type="submit"
          className="btn-primary"
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar Notificações
        </Button>
      </div>
    </form>
  )
}
