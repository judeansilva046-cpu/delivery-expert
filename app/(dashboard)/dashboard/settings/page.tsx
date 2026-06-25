'use client'

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/provider'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SettingsForm } from '@/components/modules/settings/settings-form'
import { SettingsPreferences } from '@/components/modules/settings/settings-preferences'
import { SettingsIntegrations } from '@/components/modules/settings/settings-integrations'
import { SettingsNotifications } from '@/components/modules/settings/settings-notifications'
import { Loader2, Building2, Sliders, Zap, Bell } from 'lucide-react'

type SettingsTab = 'company' | 'preferences' | 'integrations' | 'notifications'

export default function SettingsPage() {
  const { user } = useAuth()
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<SettingsTab>('company')
  const [restaurantId, setRestaurantId] = useState<string>('')

  React.useEffect(() => {
    if (user?.user_metadata?.restaurant_id) {
      setRestaurantId(user.user_metadata.restaurant_id)
    }
  }, [user])

  // Fetch restaurant data
  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['restaurant', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', restaurantId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!restaurantId,
  })

  const tabs = [
    { id: 'company' as const, label: 'Empresa', icon: Building2 },
    { id: 'preferences' as const, label: 'Preferências', icon: Sliders },
    { id: 'integrations' as const, label: 'Integrações', icon: Zap },
    { id: 'notifications' as const, label: 'Notificações', icon: Bell },
  ]

  if (isLoading || !restaurant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-brand-white">Configurações</h1>
        <p className="text-brand-gray text-sm mt-1">Gerencie dados da empresa e preferências</p>
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              className={`flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id ? 'btn-primary' : ''
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </Button>
          )
        })}
      </div>

      {/* Tab Content */}
      <Card className="bg-brand-black/30 border-brand-purple/10">
        <CardContent className="pt-6">
          {activeTab === 'company' && <SettingsForm restaurant={restaurant} restaurantId={restaurantId} />}
          {activeTab === 'preferences' && <SettingsPreferences restaurantId={restaurantId} />}
          {activeTab === 'integrations' && <SettingsIntegrations restaurantId={restaurantId} />}
          {activeTab === 'notifications' && <SettingsNotifications restaurantId={restaurantId} />}
        </CardContent>
      </Card>
    </div>
  )
}
