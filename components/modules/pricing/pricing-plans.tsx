'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'

interface PricingPlan {
  name: string
  description: string
  price: number
  period: string
  features: string[]
  cta: string
  popular?: boolean
  checkoutUrl: string
}

const plans: PricingPlan[] = [
  {
    name: 'Free',
    description: 'Para começar',
    price: 0,
    period: 'mês',
    features: [
      'Até 1 restaurante',
      'Até 5 usuários',
      'Dashboard básico',
      'Cálculo de preços simples',
      'Suporte por email',
    ],
    cta: 'Começar Grátis',
    checkoutUrl: '#',
  },
  {
    name: 'Pro',
    description: 'Para negócios em crescimento',
    price: 99,
    period: 'mês',
    features: [
      'Até 3 restaurantes',
      'Até 20 usuários',
      'Dashboard completo',
      'Calculadora de preços avançada',
      'Relatórios detalhados',
      'Integrações (Stripe, Zapier)',
      'Suporte prioritário',
    ],
    cta: 'Começar Período de Testes',
    popular: true,
    checkoutUrl: 'https://checkout.stripe.com/pay/cs_live_pro',
  },
  {
    name: 'Enterprise',
    description: 'Solução personalizada',
    price: 299,
    period: 'mês',
    features: [
      'Restaurantes ilimitados',
      'Usuários ilimitados',
      'Todas as features',
      'API customizada',
      'Suporte dedicado 24/7',
      'Treinamento incluído',
      'Integrações customizadas',
    ],
    cta: 'Falar com Vendas',
    checkoutUrl: 'mailto:vendas@deliveryexpert.com',
  },
]

export function PricingPlans() {
  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-brand-white">Planos Simples e Transparentes</h2>
        <p className="text-brand-gray">Escolha o plano ideal para seu restaurante</p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`relative border-2 transition-all ${
              plan.popular
                ? 'border-brand-purple bg-gradient-to-b from-brand-purple/10 to-brand-black/30'
                : 'border-brand-purple/20 bg-brand-black/30'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-brand-purple text-brand-white text-xs font-bold px-3 py-1 rounded-full">
                  MAIS POPULAR
                </span>
              </div>
            )}

            <CardHeader className="pt-6">
              <CardTitle className="text-brand-white text-2xl">{plan.name}</CardTitle>
              <CardDescription className="text-brand-gray">{plan.description}</CardDescription>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-brand-white">{plan.price}</span>
                <span className="text-brand-gray">R$ / {plan.period}</span>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* CTA Button */}
              <Button
                asChild
                className={`w-full ${
                  plan.popular
                    ? 'btn-primary'
                    : 'bg-brand-purple/10 hover:bg-brand-purple/20 text-brand-purple border border-brand-purple/20'
                }`}
              >
                <a href={plan.checkoutUrl}>{plan.cta}</a>
              </Button>

              {/* Features */}
              <div className="space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-brand-gray text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ Banner */}
      <div className="bg-gradient-to-r from-brand-purple/10 to-brand-purple-dark/10 border border-brand-purple/20 rounded-lg p-6 text-center">
        <p className="text-brand-white mb-2">Dúvidas sobre os planos?</p>
        <p className="text-brand-gray text-sm">
          Confira nossa seção de FAQ abaixo ou entre em contato com nosso time
        </p>
      </div>
    </div>
  )
}
