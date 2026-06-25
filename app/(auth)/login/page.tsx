'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/supabase/provider'
import { LoginForm } from '@/components/forms/login-form'

export default function LoginPage() {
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
            <h2 className="text-2xl font-bold text-brand-white">Bem-vindo de volta</h2>
            <p className="text-brand-gray text-sm mt-1">Faça login para acessar sua conta</p>
          </div>

          <LoginForm />

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-purple/20 to-transparent"></div>
            <span className="text-brand-gray text-xs">OU</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-purple/20 to-transparent"></div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={() => {
              // TODO: Implementar Google login
              console.log('Google login')
            }}
            className="w-full flex items-center justify-center gap-3 btn-secondary py-3"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Entrar com Google
          </button>

          {/* Footer links */}
          <div className="space-y-3 text-sm text-center">
            <p className="text-brand-gray">
              Não possui uma conta?{' '}
              <a
                href="/signup"
                className="text-brand-purple hover:text-brand-purple-dark transition-colors font-semibold"
              >
                Cadastre-se
              </a>
            </p>
            <a
              href="/reset-password"
              className="block text-brand-gray hover:text-brand-purple transition-colors"
            >
              Esqueceu sua senha?
            </a>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-8 text-center text-xs text-brand-gray">
          <p>🔒 Sua conta é protegida com criptografia SSL</p>
        </div>
      </div>
    </div>
  )
}
