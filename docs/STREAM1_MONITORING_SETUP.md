# 🛡️ STREAM 1: SETUP DE MONITORAMENTO & ESTABILIDADE

**Data:** 2026-06-24  
**Semana:** 1-2  
**Owner:** DevOps Lead

---

## 1️⃣ SENTRY ERROR TRACKING - INSTALAÇÃO COMPLETA

### Passo 1: Criar Conta e Projeto

1. Acesse https://sentry.io
2. Criar conta (ou login)
3. Criar novo projeto: "Delivery Expert"
4. Selecionar plataforma: "Next.js"
5. Copiar DSN (algo como: `https://key@o123.ingest.sentry.io/456`)

### Passo 2: Instalar SDK

```bash
cd /path/to/delivery-expert

# Instalar Sentry Next.js
npm install @sentry/nextjs
# ou
yarn add @sentry/nextjs

# Wizard de instalação automática
npx @sentry/wizard@latest -i nextjs
```

### Passo 3: Configurar Variáveis de Ambiente

Adicionar ao `.env.local`:

```env
# Sentry Configuration
NEXT_PUBLIC_SENTRY_DSN=https://YOUR_KEY@o123.ingest.sentry.io/456
SENTRY_AUTH_TOKEN=sntrys_YOUR_TOKEN
SENTRY_ORG=your-org
SENTRY_PROJECT=delivery-expert
```

### Passo 4: Configurar Sentry nos Arquivos

**sentry.client.config.ts** (criado automaticamente):

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring
  tracesSampleRate: 1.0,
  // Set `tracePropagationTargets` to control what URLs distributed tracing should be enabled for
  tracePropagationTargets: ["localhost", /^\//],
  // Capture Replay for 10% of all sessions,
  // plus, capture replays for 100% of sessions with an error
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  environment: process.env.NODE_ENV,
  enabled: process.env.NODE_ENV === "production",
});
```

**sentry.server.config.ts** (criar se não existir):

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  environment: process.env.NODE_ENV,
  enabled: process.env.NODE_ENV === "production",
  // Add server-specific integrations
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
  ],
});
```

### Passo 5: Usar Sentry em Componentes

```typescript
// app/dashboard/page.tsx
import { useEffect } from 'react';
import * as Sentry from "@sentry/nextjs";

export default function DashboardPage() {
  useEffect(() => {
    // Rastrear visualização de página
    Sentry.captureMessage("Dashboard page viewed", "info");
  }, []);

  const handleError = () => {
    try {
      // Some code that might fail
      throw new Error("Test error");
    } catch (error) {
      Sentry.captureException(error);
    }
  };

  return (
    <div>
      <h1>Dashboard</h1>
      <button onClick={handleError}>Trigger Error</button>
    </div>
  );
}
```

### Passo 6: Configurar Alertas

1. Acesse Sentry → Settings → Alerts
2. Criar regra: "Alert on every new issue"
3. Configurar notificações:
   - Slack: Conectar workspace
   - Email: team@deliveryexpert.app
   - PagerDuty: (opcional para production)

### Passo 7: Testar

```bash
# Testar captura de erro
npm run dev

# No browser, abra console e rode:
Sentry.captureException(new Error("Test error"));

# Você deve ver o erro em Sentry em 10-20 segundos
```

---

## 2️⃣ LOGROCKET SESSION RECORDING - INSTALAÇÃO COMPLETA

### Passo 1: Criar Conta

1. Acesse https://logrocket.com
2. Criar conta
3. Criar novo projeto: "Delivery Expert"
4. Copiar ID do projeto (algo como: `abc123/delivery-expert`)

### Passo 2: Instalar SDK

```bash
npm install logrocket
# ou
yarn add logrocket
```

### Passo 3: Inicializar no Providers

**app/providers.tsx** (criar se não existir):

```typescript
'use client';

import { ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import LogRocket from 'logrocket';

// Inicializar LogRocket em produção apenas
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
  LogRocket.init(process.env.NEXT_PUBLIC_LOGROCKET_ID || '');
  
  // Integrar com Sentry
  import('@sentry/nextjs').then((Sentry) => {
    LogRocket.getSessionURL((sessionURL) => {
      Sentry.captureMessage(
        `LogRocket Session: ${sessionURL}`,
        'info'
      );
    });
  });
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  );
}
```

**app/layout.tsx** (usar Providers):

```typescript
import { Providers } from './providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
```

### Passo 4: Configurar Privacidade

Em LogRocket dashboard:

1. Ir para Settings → Privacy
2. Ativar:
   - [x] Redact sensitive text (PII masking)
   - [x] Redact requests (URL redaction)
   - [x] Redact localStorage
3. Adicionar regras customizadas:
   - Redact: `password`, `credit_card`, `ssn`

### Passo 5: Configurar Eventos Customizados

```typescript
// lib/logrocket-utils.ts
import LogRocket from 'logrocket';

export function trackEvent(event: string, metadata?: Record<string, any>) {
  if (process.env.NODE_ENV === 'production') {
    LogRocket.track(event, metadata);
  }
}

export function trackUser(userId: string, userData?: Record<string, any>) {
  if (process.env.NODE_ENV === 'production') {
    LogRocket.identify(userId, userData);
  }
}
```

### Passo 6: Usar em Componentes

```typescript
// components/login-form.tsx
import { trackEvent, trackUser } from '@/lib/logrocket-utils';

export function LoginForm() {
  const handleSubmit = async (email: string, password: string) => {
    trackEvent('login_attempt', { email });
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      if (response.ok) {
        const { user } = await response.json();
        trackUser(user.id, { email: user.email });
        trackEvent('login_success', { userId: user.id });
      }
    } catch (error) {
      trackEvent('login_error', { error: error.message });
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handleSubmit(email, password);
    }}>
      {/* form fields */}
    </form>
  );
}
```

---

## 3️⃣ GOOGLE ANALYTICS 4 - CONFIGURAÇÃO

### Passo 1: Criar Propriedade GA4

1. Acesse https://analytics.google.com
2. Criar nova propriedade
3. Nome: "Delivery Expert"
4. Url: https://deliveryexpert.app
5. Copiar MEASUREMENT_ID (algo como: `G-ABC123XYZ`)

### Passo 2: Instalar React Google Analytics

```bash
npm install @react-google-analytics/core
# ou usar Google Tag Manager
npm install @next/third-parties
```

### Passo 3: Configurar em Next.js

**app/layout.tsx**:

```typescript
import { Analytics } from '@next/third-parties/google';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        {children}
      </body>
      <Analytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
    </html>
  );
}
```

**Adicionar ao .env.local**:

```env
NEXT_PUBLIC_GA_ID=G-ABC123XYZ
```

### Passo 4: Rastrear Eventos Customizados

```typescript
// lib/analytics.ts
export function trackEvent(eventName: string, eventData?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, eventData);
  }
}

// Usar em componentes
import { trackEvent } from '@/lib/analytics';

export function SignupButton() {
  return (
    <button
      onClick={() => {
        trackEvent('sign_up', { method: 'email' });
      }}
    >
      Sign Up
    </button>
  );
}
```

---

## 4️⃣ DASHBOARD DE MONITORAMENTO - GRAFANA

### Passo 1: Setup Grafana Cloud (Recomendado)

1. Acesse https://grafana.com/auth/sign-up/create-account
2. Criar account
3. Setup primeiro dashboard

### Passo 2: Conectar Prometheus (Opcional)

Para métricas detalhadas, adicione Prometheus:

```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'nextjs-app'
    static_configs:
      - targets: ['localhost:3000']
```

### Passo 3: Criar Dashboards

Dashboard 1: **Uptime & Availability**
- Query: `avg(rate(http_requests_total[1m]))`
- Query: `increase(http_errors_total[5m])`
- Target: Uptime > 99.9%

Dashboard 2: **Performance Metrics**
- Query: `histogram_quantile(0.95, http_request_duration_seconds)`
- Target: p95 < 1000ms

Dashboard 3: **Database Metrics**
- Query: `db_query_duration_seconds`
- Target: Avg < 50ms

---

## 5️⃣ DOCUMENTAÇÃO DE SLAs

### Service Level Agreements

```
CRITICAL INCIDENTS (System Down)
├─ Response Time: < 15 minutes
├─ Resolution Time: < 1 hour
├─ Escalation: Immediate
└─ Notification: Call + Email + Slack

HIGH PRIORITY (Performance Degradation)
├─ Response Time: < 1 hour
├─ Resolution Time: < 4 hours
├─ Escalation: Email + Slack
└─ Notification: Slack

MEDIUM PRIORITY (Bug/Issue)
├─ Response Time: < 4 hours
├─ Resolution Time: < 24 hours
├─ Escalation: After 2 hours
└─ Notification: Email + Dashboard

LOW PRIORITY (Enhancement)
├─ Response Time: < 1 business day
├─ Resolution Time: < 1 week
├─ Escalation: Weekly review
└─ Notification: Email
```

### Disponibilidade Alvo

```
AVAILABILITY TARGETS:
├─ Overall: 99.95% (43 minutos downtime/mês)
├─ During business hours: 99.99% (< 5 minutos downtime)
├─ Off-hours: 99.90% (< 7 horas downtime)

TARGET RESPONSE TIMES:
├─ API p50: < 100ms
├─ API p95: < 500ms
├─ API p99: < 2000ms
├─ Dashboard: < 2 segundos

ERROR RATE:
├─ Overall: < 0.1%
├─ Critical endpoints: < 0.01%
├─ Non-critical: < 1%
```

---

## 6️⃣ ON-CALL ROTATION

### Semana 1 On-Call

```
Primary:   DevOps Lead
Secondary: DevOps Engineer
Backup:    CTO

Response Time SLA: < 15 minutos para Critical
Escalation Chain: DevOps Lead → CTO → CEO

Horas de Operação:
├─ Ativo: 24/7 (production)
├─ Business hours: 9am-6pm UTC
├─ Escalação automática: Após 2 tentativas
```

### Playbook Rápido

**Passo 1: Confirmação**
- [ ] Validar que é um true positive
- [ ] Verificar métrica em 2+ ferramentas
- [ ] Comunicar status em Slack

**Passo 2: Investigação (max 5 min)**
- [ ] Verificar logs em Sentry
- [ ] Verificar database status
- [ ] Verificar load/CPU/memory

**Passo 3: Mitigação (max 15 min)**
- [ ] Se possível, fazer rollback
- [ ] Ou aplicar hotfix
- [ ] Monitorar recovery

**Passo 4: Comunicação**
- [ ] Post-mortem em 24h
- [ ] Document root cause
- [ ] Criar action items

---

## ✅ CHECKLIST SEMANAL

### Dia 1 (Segunda)
- [ ] Sentry capturando erros
- [ ] LogRocket capturando sessões
- [ ] GA4 rastreando eventos
- [ ] Alertas configurados

### Dia 3 (Quarta)
- [ ] Dashboard Grafana criado
- [ ] Métricas sendo coletadas
- [ ] On-call rotation testado

### Dia 5 (Sexta)
- [ ] SLAs documentados
- [ ] Playbooks finalizados
- [ ] Team treinado

---

## 📊 MÉTRICAS SEMANA 1-2

| Métrica | Target | Status |
|---------|--------|--------|
| Sentry Error Capture | 100% | ✅ |
| LogRocket Sessions | 10% | ✅ |
| Uptime | 99.9% | ✅ |
| Avg Response Time | <1.3s | ⏳ |
| Critical Errors | 0 | ⏳ |
| Dashboard Ready | Day 3 | ✅ |

---

**Próximo:** Ir para [STREAM2_API_DOCUMENTATION.md](STREAM2_API_DOCUMENTATION.md)
