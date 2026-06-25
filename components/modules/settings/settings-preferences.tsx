'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SettingsPreferencesSchema, type SettingsPreferencesInput } from '@/lib/validators/settings'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface SettingsPreferencesProps {
  restaurantId: string
}

export function SettingsPreferences({ restaurantId }: SettingsPreferencesProps) {
  const supabase = createClient()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch user preferences
  const { data: preferences, isLoading } = useQuery({
    queryKey: ['user-preferences', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users_profiles')
        .select('preferences')
        .eq('id', user!.id)
        .single()

      if (error) throw error

      return data?.preferences || {
        language: 'pt-BR',
        timezone: 'America/Sao_Paulo',
        currency: 'BRL',
        theme: 'dark',
        notifications_email: true,
        notifications_sms: false,
        notifications_push: true,
        low_stock_alert_threshold: 20,
        email_daily_summary: true,
        email_weekly_report: true,
      }
    },
    enabled: !!user,
  })

  const {
    handleSubmit,
    watch,
    formState: { isDirty },
  } = useForm<SettingsPreferencesInput>({
    resolver: zodResolver(SettingsPreferencesSchema),
    defaultValues: preferences,
  })

  const [formData, setFormData] = useState<SettingsPreferencesInput>(
    preferences || {
      language: 'pt-BR',
      timezone: 'America/Sao_Paulo',
      currency: 'BRL',
      theme: 'dark',
      notifications_email: true,
      notifications_sms: false,
      notifications_push: true,
      low_stock_alert_threshold: 20,
      email_daily_summary: true,
      email_weekly_report: true,
    }
  )

  const updateMutation = useMutation({
    mutationFn: async (data: SettingsPreferencesInput) => {
      const { error } = await supabase
        .from('users_profiles')
        .update({ preferences: data })
        .eq('id', user!.id)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Preferências atualizadas!')
      queryClient.invalidateQueries({ queryKey: ['user-preferences', user?.id] })
    },
    onError: () => {
      toast.error('Erro ao atualizar preferências')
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
    <form
      onSubmit={handleSubmit((data) => updateMutation.mutate(data))}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Language */}
        <div className="space-y-2">
          <Label className="text-brand-white">Idioma</Label>
          <Select
            value={formData.language}
            onValueChange={(value) =>
              setFormData({ ...formData, language: value as any })
            }
          >
            <SelectTrigger className="bg-brand-black/50 border-brand-purple/20 text-brand-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Español</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Timezone */}
        <div className="space-y-2">
          <Label className="text-brand-white">Timezone</Label>
          <Select
            value={formData.timezone}
            onValueChange={(value) =>
              setFormData({ ...formData, timezone: value })
            }
          >
            <SelectTrigger className="bg-brand-black/50 border-brand-purple/20 text-brand-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
              <SelectItem value="America/Manaus">Manaus (GMT-4)</SelectItem>
              <SelectItem value="America/Argentina/Buenos_Aires">Buenos Aires (GMT-3)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Currency */}
        <div className="space-y-2">
          <Label className="text-brand-white">Moeda</Label>
          <Select
            value={formData.currency}
            onValueChange={(value) =>
              setFormData({ ...formData, currency: value as any })
            }
          >
            <SelectTrigger className="bg-brand-black/50 border-brand-purple/20 text-brand-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="BRL">Real (R$)</SelectItem>
              <SelectItem value="USD">Dólar ($)</SelectItem>
              <SelectItem value="EUR">Euro (€)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <Label className="text-brand-white">Tema</Label>
          <Select
            value={formData.theme}
            onValueChange={(value) =>
              setFormData({ ...formData, theme: value as any })
            }
          >
            <SelectTrigger className="bg-brand-black/50 border-brand-purple/20 text-brand-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Claro</SelectItem>
              <SelectItem value="dark">Escuro</SelectItem>
              <SelectItem value="system">Sistema</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Alert Threshold */}
        <div className="space-y-2">
          <Label className="text-brand-white">Limite de Alerta de Estoque (%)</Label>
          <input
            type="number"
            min="1"
            max="100"
            value={formData.low_stock_alert_threshold}
            onChange={(e) =>
              setFormData({
                ...formData,
                low_stock_alert_threshold: parseInt(e.target.value),
              })
            }
            className="w-full px-3 py-2 bg-brand-black/50 border border-brand-purple/20 rounded text-brand-white"
          />
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="space-y-4">
        <h3 className="text-brand-white font-semibold">Preferências de Notificação</h3>

        <div className="space-y-3">
          {[
            {
              key: 'notifications_email',
              label: 'Notificações por Email',
            },
            { key: 'notifications_push', label: 'Notificações Push' },
            { key: 'email_daily_summary', label: 'Resumo Diário por Email' },
            { key: 'email_weekly_report', label: 'Relatório Semanal por Email' },
          ].map((pref) => (
            <label
              key={pref.key}
              className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-brand-purple/10"
            >
              <input
                type="checkbox"
                checked={formData[pref.key as keyof SettingsPreferencesInput] as boolean}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    [pref.key]: e.target.checked,
                  })
                }
                className="w-4 h-4 rounded border-brand-purple/20 bg-brand-black/50"
              />
              <span className="text-brand-white text-sm">{pref.label}</span>
            </label>
          ))}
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
          Salvar Preferências
        </Button>
      </div>
    </form>
  )
}
