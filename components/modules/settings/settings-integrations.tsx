'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Copy, Check, Loader2 } from 'lucide-react'

interface SettingsIntegrationsProps {
  restaurantId: string
}

export function SettingsIntegrations({ restaurantId }: SettingsIntegrationsProps) {
  const supabase = createClient()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Fetch integrations
  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integrations', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('restaurant_id', restaurantId)

      if (error) throw error

      const integrationMap: any = {}
      data?.forEach((item: any) => {
        integrationMap[item.type] = item
      })

      return integrationMap
    },
    enabled: !!restaurantId,
  })

  const [stripeKey, setStripeKey] = useState('')
  const [zapierUrl, setZapierUrl] = useState('')
  const [gaId, setGaId] = useState('')

  const updateIntegrationMutation = useMutation({
    mutationFn: async (data: {
      type: string
      enabled: boolean
      api_key?: string
      webhook_url?: string
    }) => {
      const existing = integrations?.[data.type]

      if (existing) {
        const { error } = await supabase
          .from('integrations')
          .update(data)
          .eq('id', existing.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('integrations')
          .insert({
            restaurant_id: restaurantId,
            type: data.type,
            ...data,
            created_at: new Date().toISOString(),
          })

        if (error) throw error
      }
    },
    onSuccess: () => {
      toast.success('Integração atualizada!')
      queryClient.invalidateQueries({ queryKey: ['integrations', restaurantId] })
    },
    onError: () => {
      toast.error('Erro ao atualizar integração')
    },
  })

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
      </div>
    )
  }

  const integrationsList = [
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Processamento de pagamentos online',
      icon: '💳',
    },
    {
      id: 'zapier',
      name: 'Zapier',
      description: 'Automações e integrações com apps',
      icon: '⚡',
    },
    {
      id: 'google_analytics',
      name: 'Google Analytics',
      description: 'Rastreamento de visitantes e conversões',
      icon: '📊',
    },
  ]

  return (
    <div className="space-y-6">
      {/* API Key Generation */}
      <Card className="bg-gradient-to-br from-brand-purple/10 to-brand-purple-dark/10 border-brand-purple/20">
        <CardHeader>
          <CardTitle className="text-brand-white">Sua Chave de API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-brand-gray text-sm">
            Use esta chave para integrar Delivery Expert com aplicações externas
          </p>
          <div className="flex items-center gap-2 bg-brand-black/50 p-3 rounded border border-brand-purple/20">
            <code className="flex-1 text-brand-white text-sm font-mono break-all">
              {user?.id || 'Carregando...'}
            </code>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copyToClipboard(user?.id || '', 'api-key')}
              className="text-brand-purple hover:text-brand-purple-light"
            >
              {copiedField === 'api-key' ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Integrations List */}
      <div className="space-y-3">
        {integrationsList.map((integration) => {
          const enabled = integrations?.[integration.id]?.enabled || false

          return (
            <Card key={integration.id} className="bg-brand-black/30 border-brand-purple/10">
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-2xl">{integration.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-brand-white font-semibold">{integration.name}</h3>
                      <p className="text-brand-gray text-sm mt-1">{integration.description}</p>
                    </div>
                  </div>

                  <Button
                    onClick={() =>
                      updateIntegrationMutation.mutate({
                        type: integration.id,
                        enabled: !enabled,
                      })
                    }
                    variant={enabled ? 'default' : 'outline'}
                    className={enabled ? 'btn-primary' : ''}
                    disabled={updateIntegrationMutation.isPending}
                  >
                    {enabled ? 'Ativo' : 'Inativo'}
                  </Button>
                </div>

                {/* Stripe Settings */}
                {integration.id === 'stripe' && enabled && (
                  <div className="mt-4 pt-4 border-t border-brand-purple/10 space-y-3">
                    <div>
                      <Label className="text-brand-white text-sm">Chave Pública Stripe</Label>
                      <Input
                        placeholder="pk_live_..."
                        value={stripeKey}
                        onChange={(e) => setStripeKey(e.target.value)}
                        className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="btn-primary"
                      onClick={() =>
                        updateIntegrationMutation.mutate({
                          type: 'stripe',
                          enabled: true,
                          api_key: stripeKey,
                        })
                      }
                    >
                      Salvar Stripe
                    </Button>
                  </div>
                )}

                {/* Zapier Settings */}
                {integration.id === 'zapier' && enabled && (
                  <div className="mt-4 pt-4 border-t border-brand-purple/10 space-y-3">
                    <div>
                      <Label className="text-brand-white text-sm">Webhook URL</Label>
                      <Input
                        placeholder="https://hooks.zapier.com/..."
                        value={zapierUrl}
                        onChange={(e) => setZapierUrl(e.target.value)}
                        className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="btn-primary"
                      onClick={() =>
                        updateIntegrationMutation.mutate({
                          type: 'zapier',
                          enabled: true,
                          webhook_url: zapierUrl,
                        })
                      }
                    >
                      Salvar Zapier
                    </Button>
                  </div>
                )}

                {/* GA Settings */}
                {integration.id === 'google_analytics' && enabled && (
                  <div className="mt-4 pt-4 border-t border-brand-purple/10 space-y-3">
                    <div>
                      <Label className="text-brand-white text-sm">ID do Google Analytics</Label>
                      <Input
                        placeholder="G-XXXXXXXXXX"
                        value={gaId}
                        onChange={(e) => setGaId(e.target.value)}
                        className="mt-1 bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="btn-primary"
                      onClick={() =>
                        updateIntegrationMutation.mutate({
                          type: 'google_analytics',
                          enabled: true,
                          api_key: gaId,
                        })
                      }
                    >
                      Salvar Google Analytics
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
