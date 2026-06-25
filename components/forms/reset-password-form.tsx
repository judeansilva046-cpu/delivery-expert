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
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react'

interface ResetPasswordFormProps {
  mode: 'resetPassword' | 'signUp' | null
  oobCode: string | null
}

// Schemas de validação
const requestResetSchema = z.object({
  email: z.string().email('Email inválido'),
})

const updatePasswordSchema = z.object({
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

type RequestResetData = z.infer<typeof requestResetSchema>
type UpdatePasswordData = z.infer<typeof updatePasswordSchema>

export function ResetPasswordForm({ mode, oobCode }: ResetPasswordFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const { toast } = useToast()
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [step, setStep] = React.useState<'request' | 'update'>('request')

  // Determinar etapa baseado no mode
  React.useEffect(() => {
    if (mode === 'resetPassword' && oobCode) {
      setStep('update')
    } else {
      setStep('request')
    }
  }, [mode, oobCode])

  // Form para request
  const requestForm = useForm<RequestResetData>({
    resolver: zodResolver(requestResetSchema),
  })

  // Form para update
  const updateForm = useForm<UpdatePasswordData>({
    resolver: zodResolver(updatePasswordSchema),
  })

  const onRequestSubmit = async (data: RequestResetData) => {
    setIsLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
      })

      if (error) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      toast({
        title: 'Email enviado',
        description: 'Verifique seu email para redefinir a senha',
      })

      setTimeout(() => {
        router.push('/login')
      }, 3000)
    } catch (err) {
      console.error('Reset error:', err)
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao processar seu pedido',
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const onUpdateSubmit = async (data: UpdatePasswordData) => {
    if (!oobCode) {
      toast({
        title: 'Erro',
        description: 'Código de reset inválido',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      })

      if (error) {
        toast({
          title: 'Erro',
          description: error.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      toast({
        title: 'Sucesso',
        description: 'Sua senha foi redefinida com sucesso',
      })

      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (err) {
      console.error('Update password error:', err)
      toast({
        title: 'Erro',
        description: 'Ocorreu um erro ao atualizar a senha',
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  if (step === 'update') {
    return (
      <form onSubmit={updateForm.handleSubmit(onUpdateSubmit)} className="space-y-4">
        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-brand-white">
            Nova senha
          </Label>
          <div className="relative">
            <Input
              {...updateForm.register('password')}
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              disabled={isLoading}
              className="bg-brand-black/50 border-brand-purple/20 text-brand-white pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray"
              disabled={isLoading}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {updateForm.formState.errors.password && (
            <p className="text-red-400 text-sm">{updateForm.formState.errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-brand-white">
            Confirmar nova senha
          </Label>
          <div className="relative">
            <Input
              {...updateForm.register('confirmPassword')}
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="••••••••"
              disabled={isLoading}
              className="bg-brand-black/50 border-brand-purple/20 text-brand-white pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray"
              disabled={isLoading}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {updateForm.formState.errors.confirmPassword && (
            <p className="text-red-400 text-sm">{updateForm.formState.errors.confirmPassword.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full btn-primary h-11 font-semibold flex items-center justify-center gap-2"
        >
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {isLoading ? 'Atualizando...' : 'Atualizar senha'}
        </Button>
      </form>
    )
  }

  return (
    <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="space-y-4">
      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-brand-white">
          E-mail
        </Label>
        <Input
          {...requestForm.register('email')}
          id="email"
          type="email"
          placeholder="seu.email@exemplo.com"
          disabled={isLoading}
          className="bg-brand-black/50 border-brand-purple/20 text-brand-white placeholder:text-gray-500"
        />
        {requestForm.formState.errors.email && (
          <p className="text-red-400 text-sm">{requestForm.formState.errors.email.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full btn-primary h-11 font-semibold flex items-center justify-center gap-2"
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {isLoading ? 'Enviando...' : 'Enviar instruções'}
      </Button>

      {/* Back link */}
      <button
        type="button"
        onClick={() => router.push('/login')}
        className="w-full flex items-center justify-center gap-2 text-brand-gray hover:text-brand-white transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao login
      </button>
    </form>
  )
}
