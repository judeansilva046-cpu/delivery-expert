'use client'

import React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ResetPasswordForm } from '@/components/forms/reset-password-form'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mode = searchParams.get('mode')
  const oobCode = searchParams.get('oobCode')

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
            <h2 className="text-2xl font-bold text-brand-white">Redefinir senha</h2>
            <p className="text-brand-gray text-sm mt-1">
              {mode === 'resetPassword'
                ? 'Digite sua nova senha'
                : 'Digite seu email para receber instruções'}
            </p>
          </div>

          <ResetPasswordForm
            mode={mode as 'resetPassword' | 'signUp' | null}
            oobCode={oobCode}
          />

          {/* Footer link */}
          <div className="text-center text-sm text-brand-gray">
            Lembrou sua senha?{' '}
            <a
              href="/login"
              className="text-brand-purple hover:text-brand-purple-dark transition-colors font-semibold"
            >
              Voltar para login
            </a>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-8 text-center text-xs text-brand-gray">
          <p>🔒 Sua senha é protegida com criptografia SSL</p>
        </div>
      </div>
    </div>
  )
}
