# Delivery Expert - Integration Guide

Guia completo de implementação das integrações de IA, Email e PWA para o Delivery Expert.

## Sumário

1. [OpenAI API Integration (Task #18)](#openai-api-integration-task-18)
2. [Email Configuration - Resend (Task #29)](#email-configuration---resend-task-29)
3. [PWA Implementation (Task #28)](#pwa-implementation-task-28)
4. [Environment Setup](#environment-setup)
5. [Testing](#testing)
6. [Deployment](#deployment)
7. [Monitoring & Logging](#monitoring--logging)

---

## OpenAI API Integration (Task #18)

### Visão Geral

Integração com OpenAI GPT-4 para:
- Recomendações de menu baseadas em dados
- Previsão de inventário
- Otimização de custos
- Análise de preços
- Análise de receitas

### Arquivos Implementados

```
lib/
├── openai.ts           # Client e funções de AI
└── logger.ts           # Sistema de logging

hooks/
└── useAI.ts            # React hook para operações de AI
```

### Setup Inicial

1. **Obter API Key**
   ```bash
   # Ir para https://platform.openai.com/api-keys
   # Criar nova chave API
   # Copiar e salvar em variável de ambiente
   ```

2. **Configurar Variáveis de Ambiente**
   ```env
   OPENAI_API_KEY=sk-your_key_here
   ```

3. **Instalar Dependências (Já incluídas)**
   ```bash
   npm install openai
   ```

### Uso Básico

#### Menu Recommendations
```typescript
import { useAI } from '@/hooks/useAI'

export function MenuOptimizer() {
  const { generateMenu, data, loading, error } = useAI()

  const handleOptimize = async () => {
    await generateMenu({
      topRecipes: [
        { id: '1', name: 'Pizza', cost: 5, margin: 60, sales: 100 }
      ],
      totalSales: 5000,
      avgOrderValue: 50
    })
  }

  return (
    <div>
      <button onClick={handleOptimize}>Otimizar Menu</button>
      {loading && <p>Gerando recomendações...</p>}
      {error && <p>Erro: {error.message}</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  )
}
```

#### Inventory Forecasting
```typescript
const { forecastStock, data, loading } = useAI()

await forecastStock({
  ingredients: [
    {
      name: 'Flour',
      usage: [10, 11, 10, 12, 11],
      currentStock: 50
    }
  ],
  daysAhead: 7,
  historicalTrend: 'stable'
})
```

#### Cost Optimization
```typescript
const { optimizeCosts, data } = useAI()

await optimizeCosts({
  expenses: [
    { category: 'Food', amount: 2000 },
    { category: 'Labor', amount: 1500 }
  ],
  revenue: 10000,
  targetMargin: 40,
  currentMargin: 35
})
```

### API de Funções

#### `generateMenuRecommendations(data)`
Gera recomendações estratégicas de menu.

**Parâmetros:**
- `topRecipes`: Array de receitas com metrics
- `totalSales`: Vendas totais
- `avgOrderValue`: Valor médio do pedido

**Retorna:** Promise com recomendações estruturadas

#### `forecastInventory(data)`
Prevê necessidades de inventário.

**Parâmetros:**
- `ingredients`: Array de ingredientes com histórico de uso
- `daysAhead`: Número de dias para prever
- `historicalTrend`: Tendência histórica

**Retorna:** Promise com previsões de estoque

#### `analyzeCostOptimization(data)`
Identifica oportunidades de economias.

**Parâmetros:**
- `expenses`: Array de despesas por categoria
- `revenue`: Receita total
- `targetMargin`: Margem desejada
- `currentMargin`: Margem atual

**Retorna:** Promise com análise de custos

#### `optimizePricing(data)`
Sugere preços ótimos.

**Parâmetros:**
- `recipes`: Array de receitas com custos e demanda
- `competitorPrices`: (Opcional) Preços de competidores
- `targetMargin`: Margem desejada

**Retorna:** Promise com recomendações de preço

#### `analyzeRecipe(data)`
Analisa receita para eficiência de custos.

**Parâmetros:**
- `name`: Nome da receita
- `ingredients`: Array de ingredientes
- `servings`: Número de porções
- `currentPrice`: Preço atual

**Retorna:** Promise com análise detalhada

### Error Handling

```typescript
const { error, setError } = useAI()

if (error) {
  logger.error('AI operation failed', { error: error.message })
  // Mostrar mensagem ao usuário
  // Implementar retry logic
}
```

---

## Email Configuration - Resend (Task #29)

### Visão Geral

Integração com Resend para:
- Email de boas-vindas
- Reset de senha
- Verificação de email
- Digest diário
- Notificações de alerta

### Arquivos Implementados

```
lib/
└── resend.ts          # Cliente e templates de email

hooks/
└── useEmail.ts        # React hook para email
```

### Setup Inicial

1. **Obter API Key Resend**
   ```bash
   # Ir para https://resend.com
   # Criar conta e projeto
   # Gerar API key em Manage API Keys
   ```

2. **Configurar Domínio**
   ```bash
   # Adicionar domínio customizado em Resend
   # Verificar registros DNS (SPF, DKIM, DMARC)
   # Opcional: usar domínio padrão resend.dev
   ```

3. **Variáveis de Ambiente**
   ```env
   RESEND_API_KEY=re_your_key_here
   RESEND_FROM_EMAIL=noreply@deliveryexpert.app
   NEXT_PUBLIC_APP_URL=https://app.deliveryexpert.com
   ```

### Uso Básico

#### Enviar Email de Boas-vindas
```typescript
import { useEmail } from '@/hooks/useEmail'

export function WelcomeEmail() {
  const { sendWelcome, loading, error, sent } = useEmail()

  const handleSend = async () => {
    await sendWelcome({
      email: 'user@example.com',
      name: 'John Doe',
      restaurantName: 'My Restaurant'
    })
  }

  return (
    <div>
      <button onClick={handleSend} disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar Email'}
      </button>
      {sent && <p>Email enviado com sucesso!</p>}
      {error && <p>Erro: {error.message}</p>}
    </div>
  )
}
```

#### Enviar Reset de Senha
```typescript
const { sendPasswordReset } = useEmail()

await sendPasswordReset({
  email: 'user@example.com',
  name: 'John Doe',
  resetLink: 'https://app.com/reset/abc123def',
  expiresIn: 24
})
```

#### Enviar Verificação de Email
```typescript
const { sendVerification } = useEmail()

await sendVerification({
  email: 'user@example.com',
  name: 'John Doe',
  verificationLink: 'https://app.com/verify/xyz789'
})
```

#### Enviar Digest Diário
```typescript
const { sendDigest } = useEmail()

await sendDigest({
  email: 'owner@restaurant.com',
  name: 'John Doe',
  dailyRevenue: 2500.50,
  ordersCount: 45,
  topItem: 'Pizza Margherita',
  lowStockItems: ['Tomato Sauce', 'Mozzarella']
})
```

#### Enviar Alerta
```typescript
const { sendAlert } = useEmail()

await sendAlert({
  email: 'owner@restaurant.com',
  name: 'John Doe',
  alertType: 'low_stock',
  message: 'Tomate sauce is running low',
  actionUrl: 'https://app.com/inventory',
  actionLabel: 'View Inventory'
})
```

### Tipos de Alerta

```typescript
type AlertType = 
  | 'low_stock'        // Estoque baixo
  | 'expiring_product' // Produto vencendo
  | 'payment_failed'   // Pagamento falhou
  | 'system'           // Notificação do sistema
```

### Integração com Supabase Auth

Configurar triggers para enviar emails automaticamente:

```sql
-- Trigger para novo usuário
CREATE FUNCTION send_welcome_email()
RETURNS TRIGGER AS $$
BEGIN
  -- Call HTTP endpoint para enviar email via Resend
  PERFORM http_post(
    'https://your-app.com/api/email/welcome',
    jsonb_build_object('user_id', NEW.id, 'email', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION send_welcome_email();
```

---

## PWA Implementation (Task #28)

### Visão Geral

Implementação de Progressive Web App com:
- Instalação em home screen
- Modo offline com caching
- Push notifications
- Background sync
- App shell

### Arquivos Implementados

```
public/
├── manifest.json          # App manifest
├── service-worker.ts      # Service worker
├── icon-*.png            # App icons (criar manualmente)
└── offline.html          # Página offline

hooks/
└── usePWA.ts             # React hook para PWA
```

### Setup Inicial

1. **Gerar Ícones**
   ```bash
   # Criar ícones em tamanhos:
   # 72x72, 96x96, 128x128, 144x144, 152x152, 192x192, 384x384, 512x512
   
   # Usar ferramenta online:
   # https://www.pwabuilder.com/imageGenerator
   # Salvar em public/
   ```

2. **Criar offline.html**
   ```bash
   # Página simples a mostrar quando offline
   # Colocar em public/offline.html
   ```

3. **VAPID Keys para Push**
   ```bash
   # Gerar chaves VAPID
   npm install -g web-push
   
   # Gerar keys
   npx web-push generate-vapid-keys
   
   # Configurar environment variables
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=...
   VAPID_PRIVATE_KEY=...
   ```

4. **Variáveis de Ambiente**
   ```env
   NEXT_PUBLIC_ENABLE_PWA=true
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key
   VAPID_PRIVATE_KEY=your_private_key
   ```

### Uso Básico

#### Verificar Estado PWA
```typescript
import { usePWA } from '@/hooks/usePWA'

export function PWAStatus() {
  const {
    isInstalled,
    isInstallable,
    isOnline,
    showInstallPrompt,
    installApp
  } = usePWA()

  return (
    <div>
      <p>Status: {isOnline ? 'Online' : 'Offline'}</p>
      {isInstallable && (
        <button onClick={installApp}>
          Instalar App
        </button>
      )}
      {isInstalled && (
        <p>App instalado!</p>
      )}
    </div>
  )
}
```

#### Habilitar Notificações
```typescript
export function NotificationSetup() {
  const {
    notificationsEnabled,
    enableNotifications,
    disableNotifications
  } = usePWA()

  const handleToggle = async () => {
    if (notificationsEnabled) {
      await disableNotifications()
    } else {
      await enableNotifications()
    }
  }

  return (
    <button onClick={handleToggle}>
      {notificationsEnabled ? 'Desabilitar' : 'Habilitar'} Notificações
    </button>
  )
}
```

#### Usar Background Sync
```typescript
import { useBackgroundSync } from '@/hooks/usePWA'

export function SyncData() {
  const { triggerSync, isSyncing, syncError } = useBackgroundSync()

  return (
    <div>
      <button onClick={triggerSync} disabled={isSyncing}>
        Sincronizar Agora
      </button>
      {syncError && <p>Erro: {syncError.message}</p>}
    </div>
  )
}
```

### Service Worker Caching Strategies

1. **Cache-First** (Assets estáticos)
   - Retorna cache se disponível
   - Fallback para rede
   - Atualiza cache em background

2. **Network-First** (API calls)
   - Tenta rede primeiro
   - Fallback para cache
   - Retorna resposta offline

3. **Offline Fallback** (HTML pages)
   - Tenta rede
   - Fallback para cache
   - Se tudo falhar, mostra offline.html

### Eventos de Push Notification

```typescript
// No servidor, enviar notificações
import webpush from 'web-push'

webpush.setVapidDetails(
  'mailto:admin@example.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

await webpush.sendNotification(subscription, JSON.stringify({
  title: 'New Order',
  body: 'You have a new order!',
  tag: 'order-notification',
  data: {
    url: '/dashboard/orders/123',
    orderId: '123'
  }
}))
```

### Atualizar Service Worker

```typescript
// Notificar sobre update disponível
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload()
  })
}

// Prompt para update
const status = await getUpdateStatus()
if (status === 'update-available') {
  showUpdatePrompt()
}
```

---

## Environment Setup

### .env.local.example

Copiar para `.env.local` e preenchero valores reais:

```bash
cp .env.local.example .env.local
```

### Variáveis Necessárias

#### OpenAI
```env
OPENAI_API_KEY=sk-...          # Obter em https://platform.openai.com
```

#### Resend
```env
RESEND_API_KEY=re_...          # Obter em https://resend.com
RESEND_FROM_EMAIL=noreply@...  # Email verificado
```

#### PWA
```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...  # Gerar com web-push
VAPID_PRIVATE_KEY=...              # Gerar com web-push
```

#### Supabase (Existente)
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### Validação

```bash
# Verificar variáveis
npm run validate:env

# Build com type checking
npm run typecheck
```

---

## Testing

### Executar Testes

```bash
# Todos os testes
npm test

# Com coverage
npm test -- --coverage

# Watch mode
npm test:watch

# E2E
npm run test:e2e
```

### Testes Implementados

```
__tests__/
├── lib/
│   ├── openai.test.ts      # Testes de AI
│   └── resend.test.ts      # Testes de Email
└── hooks/
    └── usePWA.test.ts      # Testes de PWA
```

### Exemplos de Teste

```typescript
// Testar useAI hook
describe('useAI Hook', () => {
  it('should generate menu recommendations', async () => {
    const { result } = renderHook(() => useAI())

    await act(async () => {
      await result.current.generateMenu({
        topRecipes: [],
        totalSales: 5000,
        avgOrderValue: 50
      })
    })

    expect(result.current.data).toBeDefined()
  })
})

// Testar email
describe('sendWelcomeEmail', () => {
  it('should send email successfully', async () => {
    const result = await sendWelcomeEmail({
      email: 'test@example.com',
      name: 'Test User'
    })

    expect(result?.id).toBeDefined()
  })
})
```

---

## Deployment

### Pre-requisitos

- [ ] Variáveis de ambiente configuradas
- [ ] Testes passando
- [ ] Build sem erros
- [ ] APIs testadas

### Build

```bash
# Build production
npm run build

# Verificar bundle
npm run analyze

# Start
npm start
```

### Vercel Deployment

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Production
vercel --prod
```

### Variáveis no Vercel

1. Ir para Settings → Environment Variables
2. Adicionar todas as variáveis de .env.local
3. Configurar para Production, Preview, Development conforme necessário

### Checklist Pós-Deploy

- [ ] Verificar logs no Vercel
- [ ] Testar OpenAI API
- [ ] Testar envio de emails
- [ ] Verificar PWA installable
- [ ] Testar modo offline
- [ ] Verificar push notifications

---

## Monitoring & Logging

### Logger Utility

```typescript
import { logger, measurePerformance } from '@/lib/logger'

// Diferentes níveis
logger.debug('Debug message', { data })
logger.info('Info message', { data })
logger.warn('Warning message', { data })
logger.error('Error message', { data }, error)

// Performance
logger.performance('Operation', 150) // 150ms

// API calls
logger.api('GET', '/api/data', 200, 145)
```

### Monitoramento em Produção

**Recomendado:**
1. **Sentry** - Error tracking
2. **LogRocket** - Session replay
3. **New Relic** - APM
4. **Vercel Analytics** - Performance

### Configurar Sentry

```bash
npm install @sentry/nextjs

# No instrumentation
export async function register() {
  if (process.env.NEXT_ENV === 'production') {
    await import('@/lib/sentry')
  }
}
```

### Alertas Recomendados

- [ ] Taxa de erro > 5%
- [ ] Latência API > 2s
- [ ] Falha de email
- [ ] Cota OpenAI excedida
- [ ] Service Worker registration failure

---

## Troubleshooting

### OpenAI

**Erro:** "Invalid API Key"
- Verificar OPENAI_API_KEY em .env.local
- Confirmar que chave está ativa em https://platform.openai.com

**Erro:** "Rate limit exceeded"
- Implementar retry com backoff exponencial
- Verificar quota

### Resend

**Erro:** "Invalid from address"
- Verificar RESEND_FROM_EMAIL
- Email deve estar verificado em Resend

**Emails chegando em spam**
- Configurar SPF, DKIM, DMARC
- Usar domínio próprio (não resend.dev)

### PWA

**Service Worker não registra**
- Verificar que `service-worker.js` existe em `public/`
- Verificar HTTPS (obrigatório em produção)
- Limpar cache do browser

**Notificações não funcionam**
- Verificar VAPID keys
- Confirmar permissão do usuário
- Testar em dev com localhost

**App não instala**
- Verificar `manifest.json`
- Verificar ícones em `public/`
- Necessário HTTPS em produção

---

## Recursos Adicionais

- [OpenAI Documentation](https://platform.openai.com/docs)
- [Resend Documentation](https://resend.com/docs)
- [PWA Checklist](https://www.pwabuilder.com/)
- [Next.js PWA Guide](https://nextjs.org/learn/pwa)
- [Service Workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

---

**Última atualização:** Junho 2024
**Versão:** 1.0.0
