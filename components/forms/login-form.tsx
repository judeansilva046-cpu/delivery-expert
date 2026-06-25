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
const loginSchema = z.object({
  email: z.string().email('Email inválido').min(1, 'Email obrigatório'),
  password: z.string().min(1, 'Senha obrigatória').min(6, 'Mínimo 6 caracteres'),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)

    try {
      // Sign in com Supabase
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        toast({
          title: 'Erro na autenticação',
          description: error.message || 'Verifique suas credenciais',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      if (!authData.user) {
        toast({
          title: 'Erro',
          description: 'Falha ao autenticar',
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      // Check if user has a profile
      const { data: profile, error: profileError } = await supabase
        .from('users_profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single()

      if (profileError || !profile) {
        toast({
          title: 'Perfil não encontrado',
          description: 'Entre em contato com o suporte',
          variant: 'destructive',
        })
        await supabase.auth.signOut()
        setIsLoading(false)
        return
      }

      toast({
        title: 'Login realizado',
        description: `Bem-vindo, ${profile.name}!`,
      })

      // Redirect to dashboard
      setTimeout(() => {
        router.push('/dashboard')
      }, 500)
    } catch (err) {
      console.error('Login error:', err)
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao fazer login',
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-brand-purple/50"
        />
        {errors.email && (
          <p className="text-red-400 text-sm">{errors.email.message}</p>
        )}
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
            className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500 focus:border-brand-purple focus:ring-brand-purple/50 pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray hover:text-brand-white transition-colors"
            disabled={isLoading}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-400 text-sm">{errors.password.message}</p>
        )}
      </div>

      {/* Remember me */}
      <div className="flex items-center gap-2">
        <input
          {...register('rememberMe')}
          id="rememberMe"
          type="checkbox"
          className="w-4 h-4 rounded border-brand-purple/20 bg-brand-black/50 text-brand-purple cursor-pointer"
          disabled={isLoading}
        />
        <label
          htmlFor="rememberMe"
          className="text-sm text-brand-gray cursor-pointer hover:text-brand-white transition-colors"
        >
          Lembrar de mim
        </label>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full btn-primary h-11 font-semibold flex items-center justify-center gap-2"
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {isLoading ? 'Autenticando...' : 'Entrar'}
      </Button>
    </form>
  )
}
