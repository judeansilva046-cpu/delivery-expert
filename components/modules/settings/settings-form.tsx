'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SettingsCompanySchema, type SettingsCompanyInput } from '@/lib/validators/settings'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface SettingsFormProps {
  restaurant: any
  restaurantId: string
}

export function SettingsForm({ restaurant, restaurantId }: SettingsFormProps) {
  const supabase = createClient()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsCompanyInput>({
    resolver: zodResolver(SettingsCompanySchema),
    defaultValues: {
      restaurant_name: restaurant?.name || '',
      email: restaurant?.email || '',
      phone: restaurant?.phone || '',
      address: restaurant?.address || '',
      website: restaurant?.website || '',
      logo_url: restaurant?.logo_url || '',
    },
  })

  const updateMutation = useMutation({
    mutationFn: async (data: SettingsCompanyInput) => {
      const { error } = await supabase
        .from('restaurants')
        .update({
          name: data.restaurant_name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          website: data.website,
          logo_url: data.logo_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', restaurantId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Configurações atualizadas com sucesso!')
      queryClient.invalidateQueries({ queryKey: ['restaurant', restaurantId] })
    },
    onError: (error) => {
      toast.error('Erro ao atualizar configurações')
      console.error(error)
    },
  })

  return (
    <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Restaurant Name */}
        <div className="space-y-2">
          <Label htmlFor="restaurant_name" className="text-brand-white">
            Nome do Restaurante
          </Label>
          <Input
            id="restaurant_name"
            placeholder="Nome"
            {...register('restaurant_name')}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
          />
          {errors.restaurant_name && (
            <p className="text-red-400 text-sm">{errors.restaurant_name.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-brand-white">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="email@restaurante.com"
            {...register('email')}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
          />
          {errors.email && (
            <p className="text-red-400 text-sm">{errors.email.message}</p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-brand-white">
            Telefone
          </Label>
          <Input
            id="phone"
            placeholder="(11) 99999-9999"
            {...register('phone')}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
          />
          {errors.phone && (
            <p className="text-red-400 text-sm">{errors.phone.message}</p>
          )}
        </div>

        {/* Website */}
        <div className="space-y-2">
          <Label htmlFor="website" className="text-brand-white">
            Website
          </Label>
          <Input
            id="website"
            type="url"
            placeholder="https://restaurante.com"
            {...register('website')}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
          />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-2">
        <Label htmlFor="address" className="text-brand-white">
          Endereço
        </Label>
        <Input
          id="address"
          placeholder="Rua, número, complemento"
          {...register('address')}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
        />
      </div>

      {/* Logo URL */}
      <div className="space-y-2">
        <Label htmlFor="logo_url" className="text-brand-white">
          URL do Logo
        </Label>
        <Input
          id="logo_url"
          type="url"
          placeholder="https://..."
          {...register('logo_url')}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-brand-gray/50"
        />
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
          Salvar Alterações
        </Button>
      </div>
    </form>
  )
}
