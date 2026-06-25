/**
 * Resend Email Integration Module
 * Handles all email operations: welcome, password reset, notifications
 * Task #29: Email Configuration
 */

import { Resend } from 'resend'
import { logger } from '@/lib/logger'

// Initialize Resend client
const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@deliveryexpert.app'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(params: {
  email: string
  name: string
  restaurantName?: string
}) {
  try {
    logger.info('Sending welcome email', { email: params.email, name: params.name })

    const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background-color: #0F172A; color: white; padding: 20px; text-align: center; border-radius: 5px; }
      .content { padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px; margin-top: 20px; }
      .button { display: inline-block; background-color: #3B82F6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Bem-vindo ao Delivery Expert!</h1>
      </div>
      <div class="content">
        <p>Olá ${params.name},</p>
        <p>Obrigado por se registrar no Delivery Expert. Você agora tem acesso a uma plataforma completa de gestão para seu restaurante${params.restaurantName ? ` ${params.restaurantName}` : ''}.</p>
        <h3>O que você pode fazer:</h3>
        <ul>
          <li>Gerenciar inventário e estoque</li>
          <li>Controlar receitas e custos</li>
          <li>Acompanhar compras e fornecedores</li>
          <li>Otimizar preços com IA</li>
          <li>Analisar vendas e gerar relatórios</li>
          <li>Gerenciar sua equipe</li>
        </ul>
        <p>Para começar, acesse seu dashboard clicando no botão abaixo:</p>
        <a href="${APP_URL}/dashboard" class="button">Acessar Dashboard</a>
        <p>Se você tiver dúvidas, entre em contato com nosso suporte.</p>
        <p>Atenciosamente,<br>Equipe Delivery Expert</p>
      </div>
      <div class="footer">
        <p>&copy; 2024 Delivery Expert. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>
    `

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: 'Bem-vindo ao Delivery Expert',
      html: htmlContent,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    logger.info('Welcome email sent successfully', { email: params.email, id: response.data?.id })
    return response.data
  } catch (error) {
    logger.error('Failed to send welcome email', { email: params.email }, error instanceof Error ? error : new Error(String(error)))
    throw error
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(params: {
  email: string
  name: string
  resetLink: string
  expiresIn: number
}) {
  try {
    logger.info('Sending password reset email', { email: params.email })

    const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background-color: #DC2626; color: white; padding: 20px; text-align: center; border-radius: 5px; }
      .content { padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px; margin-top: 20px; }
      .button { display: inline-block; background-color: #3B82F6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
      .warning { background-color: #FEF3C7; padding: 10px; border-left: 4px solid #F59E0B; margin: 10px 0; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Redefinição de Senha</h1>
      </div>
      <div class="content">
        <p>Olá ${params.name},</p>
        <p>Recebemos uma solicitação para redefinir sua senha no Delivery Expert.</p>
        <p>Clique no botão abaixo para criar uma nova senha:</p>
        <a href="${params.resetLink}" class="button">Redefinir Senha</a>
        <div class="warning">
          <strong>Aviso:</strong> Este link expira em ${params.expiresIn} horas. Se você não solicitou isso, ignore este email.
        </div>
        <p>Se o botão não funcionar, copie e cole este link no seu navegador:</p>
        <p><small>${params.resetLink}</small></p>
        <p>Se você não solicitou uma redefinição de senha, entre em contato com nosso suporte imediatamente.</p>
        <p>Atenciosamente,<br>Equipe Delivery Expert</p>
      </div>
      <div class="footer">
        <p>&copy; 2024 Delivery Expert. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>
    `

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: 'Redefinição de Senha - Delivery Expert',
      html: htmlContent,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    logger.info('Password reset email sent successfully', { email: params.email, id: response.data?.id })
    return response.data
  } catch (error) {
    logger.error('Failed to send password reset email', { email: params.email }, error instanceof Error ? error : new Error(String(error)))
    throw error
  }
}

/**
 * Send email verification
 */
export async function sendVerificationEmail(params: {
  email: string
  name: string
  verificationLink: string
}) {
  try {
    logger.info('Sending verification email', { email: params.email })

    const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background-color: #0F172A; color: white; padding: 20px; text-align: center; border-radius: 5px; }
      .content { padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px; margin-top: 20px; }
      .button { display: inline-block; background-color: #10B981; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Verificar Email</h1>
      </div>
      <div class="content">
        <p>Olá ${params.name},</p>
        <p>Obrigado por se registrar no Delivery Expert. Por favor, verifique seu endereço de email clicando no botão abaixo:</p>
        <a href="${params.verificationLink}" class="button">Verificar Email</a>
        <p>Se o botão não funcionar, copie e cole este link no seu navegador:</p>
        <p><small>${params.verificationLink}</small></p>
        <p>Atenciosamente,<br>Equipe Delivery Expert</p>
      </div>
      <div class="footer">
        <p>&copy; 2024 Delivery Expert. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>
    `

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: 'Verificar Email - Delivery Expert',
      html: htmlContent,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    logger.info('Verification email sent successfully', { email: params.email, id: response.data?.id })
    return response.data
  } catch (error) {
    logger.error('Failed to send verification email', { email: params.email }, error instanceof Error ? error : new Error(String(error)))
    throw error
  }
}

/**
 * Send daily digest notification
 */
export async function sendDailyDigest(params: {
  email: string
  name: string
  dailyRevenue: number
  ordersCount: number
  topItem: string
  lowStockItems: string[]
}) {
  try {
    logger.info('Sending daily digest', { email: params.email })

    const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background-color: #0F172A; color: white; padding: 20px; text-align: center; border-radius: 5px; }
      .content { padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px; margin-top: 20px; }
      .metric { background-color: #F3F4F6; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #3B82F6; }
      .metric-label { font-size: 12px; color: #666; text-transform: uppercase; }
      .metric-value { font-size: 24px; font-weight: bold; color: #0F172A; }
      .warning { background-color: #FEE2E2; padding: 10px; border-left: 4px solid #DC2626; margin: 10px 0; }
      .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Relatório Diário - Delivery Expert</h1>
      </div>
      <div class="content">
        <p>Olá ${params.name},</p>
        <p>Aqui está seu relatório diário:</p>

        <div class="metric">
          <div class="metric-label">Receita do Dia</div>
          <div class="metric-value">R\$ ${params.dailyRevenue.toFixed(2)}</div>
        </div>

        <div class="metric">
          <div class="metric-label">Número de Pedidos</div>
          <div class="metric-value">${params.ordersCount}</div>
        </div>

        <div class="metric">
          <div class="metric-label">Item Mais Vendido</div>
          <div class="metric-value">${params.topItem}</div>
        </div>

        ${params.lowStockItems.length > 0 ? `
        <div class="warning">
          <strong>Itens com Estoque Baixo:</strong>
          <ul>
            ${params.lowStockItems.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
        ` : ''}

        <p>Para mais detalhes, acesse seu dashboard.</p>
        <p>Atenciosamente,<br>Equipe Delivery Expert</p>
      </div>
      <div class="footer">
        <p>&copy; 2024 Delivery Expert. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>
    `

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: 'Seu Relatório Diário - Delivery Expert',
      html: htmlContent,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    logger.info('Daily digest sent successfully', { email: params.email, id: response.data?.id })
    return response.data
  } catch (error) {
    logger.error('Failed to send daily digest', { email: params.email }, error instanceof Error ? error : new Error(String(error)))
    throw error
  }
}

/**
 * Send alert notification
 */
export async function sendAlertNotification(params: {
  email: string
  name: string
  alertType: 'low_stock' | 'expiring_product' | 'payment_failed' | 'system'
  message: string
  actionUrl?: string
  actionLabel?: string
}) {
  try {
    logger.info('Sending alert notification', { email: params.email, type: params.alertType })

    const alertColors: Record<string, string> = {
      low_stock: '#F59E0B',
      expiring_product: '#DC2626',
      payment_failed: '#DC2626',
      system: '#0F172A',
    }

    const alertTitles: Record<string, string> = {
      low_stock: 'Aviso: Estoque Baixo',
      expiring_product: 'Aviso: Produto Vencendo',
      payment_failed: 'Erro: Pagamento Falhou',
      system: 'Notificação do Sistema',
    }

    const borderColor = alertColors[params.alertType] || '#0F172A'
    const title = alertTitles[params.alertType] || 'Notificação'

    const htmlContent = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .alert { border-left: 4px solid ${borderColor}; padding: 20px; background-color: #F9FAFB; border-radius: 5px; }
      .alert-title { font-size: 16px; font-weight: bold; color: ${borderColor}; margin-bottom: 10px; }
      .button { display: inline-block; background-color: ${borderColor}; color: white; padding: 12px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="alert">
        <div class="alert-title">${title}</div>
        <p>${params.message}</p>
        ${params.actionUrl && params.actionLabel ? `<a href="${params.actionUrl}" class="button">${params.actionLabel}</a>` : ''}
      </div>
      <div class="footer">
        <p>&copy; 2024 Delivery Expert. Todos os direitos reservados.</p>
      </div>
    </div>
  </body>
</html>
    `

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: title,
      html: htmlContent,
    })

    if (response.error) {
      throw new Error(response.error.message)
    }

    logger.info('Alert notification sent successfully', { email: params.email, id: response.data?.id })
    return response.data
  } catch (error) {
    logger.error('Failed to send alert notification', { email: params.email, type: params.alertType }, error instanceof Error ? error : new Error(String(error)))
    throw error
  }
}

export { resend }
