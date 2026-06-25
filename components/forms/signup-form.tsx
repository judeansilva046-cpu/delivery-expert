'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

// Schema de validação
const signupSchema = z.object({
  name: z.string().min(3, 'Nome com mínimo 3 caracteres').max(255),
  email: z.string().email('Email inválido'),
  restaurantName: z.string().min(3, 'Nome do restaurante com mínimo 3 caracteres').max(255),
  password: z.string().min(8, 'Mínimo 8 caracteres').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Deve conter letras maiúsculas, minúsculas e números'
  ),
  confirmPassword: z.string(),
  terms: z.boolean().refine(v => v === true, 'Você deve aceitar os termos'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

type SignupFormData = z.infer<typeof signupSchema>

export function SignupForm() {
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true)

    try {
      // 1. Criar tenant
      const { data: tenantData, error: tenantError } = await supabase
        .from('tenants')
        .insert({
          name: data.restaurantName,
          email: data.email,
        })
        .select()
        .single()

      if (tenantError || !tenantData) {
        toast({
          title: 'Erro ao criar organização',
          description: tenantError?.message || 'Tente novamente',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      // 2. Criar restaurante
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .insert({
          tenant_id: tenantData.id,
          name: data.restaurantName,
          email: data.email,
        })
        .select()
        .single()

      if (restaurantError) {
        toast({
          title: 'Erro ao criar restaurante',
          description: restaurantError.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      // 3. Criar usuário no Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
          },
        },
      })

      if (authError) {
        toast({
          title: 'Erro ao criar conta',
          description: authError.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      if (!authData.user) {
        toast({
          title: 'Erro',
          description: 'Falha ao criar usuário',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      // 4. Criar profile do usuário
      const { error: profileError } = await supabase
        .from('users_profiles')
        .insert({
          id: authData.user.id,
          email: data.email,
          name: data.name,
          tenant_id: tenantData.id,
          restaurant_id: restaurantData.id,
          role: 'owner',
        })

      if (profileError) {
        toast({
          title: 'Erro ao criar perfil',
          description: profileError.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      toast({
        title: 'Conta criada com sucesso',
        description: 'Verifique seu email para confirmar a conta',
      })

      // Redirect após 2 segundos
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (err) {
      console.error('Signup error:', err)
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao criar sua conta',
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-brand-white">
          Nome completo
        </Label>
        <Input
          {...register('name')}
          id="name"
          placeholder="Seu nome"
          disabled={isLoading}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple"
        />
        {errors.name && <p className="text-red-400 text-sm">{errors.name.message}</p>}
      </div>

      {/* Restaurant Name */}
      <div className="space-y-2">
        <Label htmlFor="restaurantName" className="text-brand-white">
          Nome do restaurante
        </Label>
        <Input
          {...register('restaurantName')}
          id="restaurantName"
          placeholder="Seu restaurante"
          disabled={isLoading}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple"
        />
        {errors.restaurantName && (
          <p className="text-red-400 text-sm">{errors.restaurantName.message}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-brand-white">
          E-mail
        </Label>
        <Input
          {...register('email')}
          id="email"
          type="email"
          placeholder="seu.email@exemplo.com"
          disabled={isLoading}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple"
        />
        {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-brand-white">
          Senha
        </Label>
        <div className="relative">
          <Input
            {...register('password')}
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            disabled={isLoading}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray hover:text-brand-white"
            disabled={isLoading}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && <p className="text-red-400 text-sm">{errors.password.message}</p>}
        <p className="text-xs text-brand-gray">
          Mínimo 8 caracteres, com letras maiúsculas, minúsculas e números
        </p>
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-brand-white">
          Confirmar senha
        </Label>
        <div className="relative">
          <Input
            {...register('confirmPassword')}
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="••••••••"
            disabled={isLoading}
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple pr-10"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray hover:text-brand-white"
            disabled={isLoading}
          >
            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-red-400 text-sm">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Terms */}
      <div className="flex items-start gap-2">
        <input
          {...register('terms')}
          id="terms"
          type="checkbox"
          className="w-4 h-4 mt-0.5 rounded border-brand-purple/20 bg-brand-black/50 text-brand-purple cursor-pointer"
          disabled={isLoading}
        />
        <label htmlFor="terms" className="text-xs text-brand-gray cursor-pointer">
          Aceito os{' '}
          <a href="#" className="text-brand-purple hover:text-brand-purple-dark">
            termos de serviço
          </a>{' '}
          e a{' '}
          <a href="#" className="text-brand-purple hover:text-brand-purple-dark">
            política de privacidade
          </a>
        </label>
      </div>
      {errors.terms && <p className="text-red-400 text-sm">{errors.terms.message}</p>}

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full btn-primary h-11 font-semibold flex items-center justify-center gap-2"
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {isLoading ? 'Criando conta...' : 'Criar conta'}
      </Button>
    </form>
  )
}
