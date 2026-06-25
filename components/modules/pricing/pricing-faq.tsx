'use client'

import React, { useState } from 'react'
import { Card } from '@/components/ui/card'
import { ChevronDown } from 'lucide-react'

interface FAQItem {
  question: string
  answer: string
}

const faqs: FAQItem[] = [
  {
    question: 'Como funciona a calculadora de preços?',
    answer: 'A calculadora leva em conta o custo base da receita, custos de embalagem, taxa de entrega e impostos para calcular um preço sugerido com base na margem de lucro desejada. Você pode ajustar todos esses parâmetros para encontrar o melhor preço.',
  },
  {
    question: 'Posso usar a calculadora sem estar em um plano pago?',
    answer: 'Sim! A calculadora de preços está disponível até no plano Free. Você terá acesso a funcionalidades básicas com um único restaurante.',
  },
  {
    question: 'Como mudo de plano?',
    answer: 'Você pode mudar de plano a qualquer momento nas configurações da sua conta. Se passar de um plano mais caro para um mais barato, o crédito será aplicado na próxima fatura.',
  },
  {
    question: 'Há período de teste gratuito?',
    answer: 'Sim! O plano Pro oferece 14 dias de teste gratuito. Você terá acesso a todas as features premium sem custo inicial. Não será cobrado a menos que confirme ao final do período.',
  },
  {
    question: 'Como funciona o cancelamento?',
    answer: 'Você pode cancelar sua assinatura a qualquer momento. O acesso continuará até o final do seu ciclo de faturamento atual. Nenhuma taxa de cancelamento.',
  },
  {
    question: 'Quais integrações estão disponíveis?',
    answer: 'No plano Pro, você tem acesso a integrações com Stripe para pagamentos, Zapier para automações, e Google Analytics para rastreamento. No Enterprise, podemos customizar integrações.',
  },
]

export function PricingFAQ() {
  const [openId, setOpenId] = useState<number | null>(0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-brand-white">Perguntas Frequentes</h2>
        <p className="text-brand-gray">Encontre respostas para as dúvidas comuns</p>
      </div>

      {/* FAQ Accordion */}
      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((faq, index) => (
          <Card
            key={index}
            className="bg-brand-black/30 border-brand-purple/10 overflow-hidden transition-all"
          >
            <button
              onClick={() => setOpenId(openId === index ? null : index)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-brand-purple/5 transition-colors"
            >
              <h3 className="text-left text-brand-white font-semibold">{faq.question}</h3>
              <ChevronDown
                className={`w-5 h-5 text-brand-purple flex-shrink-0 transition-transform ${
                  openId === index ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openId === index && (
              <div className="px-6 py-4 bg-brand-purple/5 border-t border-brand-purple/10">
                <p className="text-brand-gray text-sm leading-relaxed">{faq.answer}</p>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Support Section */}
      <div className="bg-gradient-to-r from-brand-purple/10 to-brand-purple-dark/10 border border-brand-purple/20 rounded-lg p-8 text-center space-y-4">
        <h3 className="text-xl font-bold text-brand-white">Ainda tem dúvidas?</h3>
        <p className="text-brand-gray">
          Entre em contato com nosso time de suporte. Estamos aqui para ajudar.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button className="px-6 py-2 bg-brand-purple text-brand-white rounded-lg hover:bg-brand-purple-light transition-colors">
            Enviar Email
          </button>
          <button className="px-6 py-2 border border-brand-purple text-brand-purple rounded-lg hover:bg-brand-purple/10 transition-colors">
            Chat ao Vivo
          </button>
        </div>
      </div>
    </div>
  )
}
