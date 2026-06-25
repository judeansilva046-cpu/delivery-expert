'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/supabase/provider'
import { SignupForm } from '@/components/forms/signup-form'

export default function SignupPage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  React.useEffect(() => {
    if (user && !isLoading) {
      router.push('/dashboard')
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-dark">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-purple"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-dark via-brand-black to-brand-dark flex items-center justify-center p-4">
      {/* Background blur effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-purple/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-brand-purple-dark/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-brand-white mb-2">
            Delivery Expert<span className="text-brand-purple">®</span>
          </h1>
          <p className="text-brand-gray text-sm">Gestão inteligente para restaurantes</p>
        </div>

        {/* Glass card */}
        <div className="glassmorphic-dark p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-brand-white">Criar conta</h2>
            <p className="text-brand-gray text-sm mt-1">Comece a gerenciar seu restaurante agora</p>
          </div>

          <SignupForm />

          {/* Footer link */}
          <div className="text-center text-sm text-brand-gray">
            Já possui uma conta?{' '}
            <a
              href="/login"
              className="text-brand-purple hover:text-brand-purple-dark transition-colors font-semibold"
            >
              Faça login
            </a>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-8 text-center text-xs text-brand-gray">
          <p>🔒 Seus dados são protegidos com criptografia SSL</p>
        </div>
      </div>
    </div>
  )
}
