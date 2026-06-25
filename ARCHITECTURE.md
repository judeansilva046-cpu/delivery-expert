# 🏗️ DELIVERY EXPERT® - MANIFESTO TÉCNICO & ARQUITETURA

## Visão Geral
Plataforma SaaS premium para gestão de operações de food service (restaurantes, dark kitchens, pizzarias, hamburguerias, cafeterias).

**Stack**: Next.js 15 + TypeScript + Supabase + PostgreSQL + OpenAI
**Deploy**: Netlify  
**Padrão**: Multi-tenant com isolamento total
**Escala**: 0 → 100k+ restaurantes

---

## 1️⃣ PRINCÍPIOS ARQUITETÔNICOS

### 1.1 Multi-Tenant
- Cada restaurante = tenant isolado
- Dados completamente separados por `tenant_id` e `restaurant_id`
- RLS obrigatório em TODAS as tabelas
- Usuários veem APENAS dados do seu tenant/restaurante

### 1.2 Segurança First
- Supabase Auth com JWT
- RLS policies em cada tabela
- Auditoria em ações críticas
- LGPD compliant
- Rate limiting na API
- Sanitização de inputs

### 1.3 Escalabilidade
- Arquitetura stateless
- Lazy loading de dados
- Pagination obrigatória
- Índices no PostgreSQL
- Cache com TanStack Query
- Connection pooling Supabase

### 1.4 Qualidade
- TypeScript strict mode
- Zero vulnerabilidades conhecidas
- Testes em 3 camadas (unit, integration, E2E)
- Code coverage > 80%
- Lint + Prettier em CI/CD

### 1.5 UX Premium
- Dark theme glassmorphism
- Responsivo (mobile-first)
- Acessibilidade (WCAG AA)
- Animações suaves
- Empty states informativos
- Loading & error states em tudo

---

## 2️⃣ ESTRUTURA DE PASTAS

```
delivery-expert/
├── app/                          # Next.js 15 App Router
│   ├── (auth)/                   # Grupo sem layout: login, signup, reset
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── reset-password/page.tsx
│   ├── (dashboard)/              # Grupo com layout: dashboard
│   │   ├── layout.tsx            # AppLayout com sidebar
│   │   ├── dashboard/page.tsx    # KPIs & home
│   │   ├── recipes/              # Ficha Técnica
│   │   ├── pricing/              # Precificação
│   │   ├── inventory/            # Estoque
│   │   ├── purchases/            # Compras
│   │   ├── suppliers/            # Fornecedores
│   │   ├── team/                 # Equipe
│   │   ├── finance/              # Financeiro
│   │   ├── reports/              # Relatórios
│   │   ├── assistant/            # IA Assistente
│   │   ├── settings/             # Configurações
│   │   └── admin/                # Admin Master (só se admin_master)
│   ├── api/                      # API routes (se necessário)
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Redirect automático
│   ├── providers.tsx             # Providers globais
│   └── globals.css               # Estilos globais
│
├── components/
│   ├── ui/                       # Shadcn/UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── toaster.tsx
│   │   └── ... (mais componentes)
│   ├── layout/                   # Componentes de layout
│   │   ├── app-sidebar.tsx
│   │   ├── app-header.tsx
│   │   ├── app-footer.tsx
│   │   ├── breadcrumb.tsx
│   │   └── nav-menu.tsx
│   ├── forms/                    # Formulários
│   │   ├── login-form.tsx
│   │   ├── recipe-form.tsx
│   │   ├── ingredient-form.tsx
│   │   └── ... (mais formulários)
│   ├── modules/                  # Componentes de módulos
│   │   ├── recipes/
│   │   ├── inventory/
│   │   ├── purchases/
│   │   └── ...
│   └── common/                   # Componentes genéricos
│       ├── loading.tsx
│       ├── error-boundary.tsx
│       ├── empty-state.tsx
│       └── ...
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts            # Browser client
│   │   ├── server.ts            # Server client
│   │   ├── provider.tsx         # Auth context
│   │   └── queries.ts           # Query helpers
│   ├── api/                      # API clients
│   │   ├── openai.ts
│   │   ├── resend.ts
│   │   └── ...
│   ├── utils.ts                  # Utilitários gerais
│   ├── validators.ts             # Validações com Zod
│   ├── hooks.ts                  # React hooks customizados
│   ├── constants.ts              # Constantes
│   └── errors.ts                 # Tratamento de erros
│
├── hooks/
│   ├── use-auth.ts              # Auth context
│   ├── use-restaurant.ts        # Restaurant context
│   ├── use-toast.ts             # Toast notifications
│   ├── use-queries.ts           # TanStack Query hooks
│   └── ...
│
├── types/
│   ├── index.ts                 # Tipos principais
│   ├── database.ts              # Tipos do banco
│   ├── api.ts                   # Tipos de API
│   └── ...
│
├── styles/
│   └── globals.css              # Já em app/
│
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   ├── robots.txt
│   └── images/
│
├── .env.example                  # Variáveis de exemplo
├── .env.local                    # Variáveis locais (git ignore)
├── .eslintrc.json
├── .gitignore
├── eslint.config.js
├── jest.config.js
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 3️⃣ BANCO DE DADOS (PostgreSQL + Supabase)

### 3.1 Tabelas Essenciais

```sql
-- Tenants (Organizações)
tenants (id, name, document, phone, email, created_at, updated_at)

-- Restaurantes
restaurants (id, tenant_id, name, logo_url, address, phone, email, created_at, updated_at)

-- Usuários
users_profiles (id, email, name, avatar_url, phone, role, tenant_id, restaurant_id, created_at, updated_at)

-- Permissões & Roles
roles (id, name, description, permissions[], created_at)
permissions (id, name, description, created_at)

-- Ficha Técnica & Ingredientes
recipes (id, restaurant_id, name, category, image_url, yield, final_weight, prep_time_minutes, cost, cmv_percentage, created_at, updated_at)
recipe_ingredients (id, recipe_id, ingredient_id, quantity, unit, cost_per_unit)
ingredients (id, restaurant_id, name, unit, current_stock, minimum_stock, cost_per_unit, created_at, updated_at)

-- Estoque
stock_movements (id, ingredient_id, type, quantity, unit, notes, created_at, created_by)
stock_batches (id, ingredient_id, quantity, cost_per_unit, expiry_date, batch_number, received_date)

-- Compras & Fornecedores
suppliers (id, restaurant_id, name, contact_name, phone, email, document, rating, created_at, updated_at)
purchases (id, restaurant_id, supplier_id, status, total_amount, created_at, updated_at)
purchase_items (id, purchase_id, ingredient_id, quantity, unit, unit_price, subtotal)

-- Precificação
price_simulations (id, recipe_id, base_cost, packaging_cost, delivery_tax, taxes, desired_margin, suggested_price, estimated_profit, created_at)

-- Financeiro
financial_transactions (id, restaurant_id, type, category, description, amount, cost_center, transaction_date, created_at)

-- Equipe
employees (id, restaurant_id, name, email, phone, role, salary, hired_date, documents, notes, created_at, updated_at)
schedules (id, employee_id, date, start_time, end_time)
days_off (id, employee_id, start_date, end_date, type, reason)

-- IA & Auditoria
ai_logs (id, restaurant_id, action, input, output, created_at)
audit_logs (id, user_id, tenant_id, action, table_name, record_id, changes, ip_address, created_at)

-- Planos & Assinaturas
subscription_plans (id, name, price, billing_period, max_restaurants, max_users, features[], created_at)
subscriptions (id, tenant_id, plan_id, status, start_date, end_date, created_at, updated_at)

-- Relatórios
reports (id, restaurant_id, type, data, generated_at, created_by)
```

### 3.2 RLS Policies
- Usuários veem apenas dados do seu `tenant_id` + `restaurant_id`
- Admin Master vê tudo
- Cada role tem permissões específicas
- Tudo via Supabase RLS policies

### 3.3 Índices Críticos
- (tenant_id, restaurant_id) em todas as tabelas
- (user_id) em audit_logs
- (ingredient_id) em stock_movements
- (recipe_id, restaurant_id) em recipes
- ForeignKeys obrigatórias

---

## 4️⃣ AUTENTICAÇÃO & AUTORIZAÇÃO

### 4.1 Supabase Auth
- Email/Password
- Google OAuth
- JWT automático
- Session management

### 4.2 Roles & Permissions
```
Admin Master:     Acesso total (admin só, sem restaurante específico)
Owner:            Acesso total ao restaurante
Manager:          Acesso total ao restaurante
Finance:          Apenas módulo financeiro + relatórios
Stock:            Apenas módulo estoque
Purchases:        Apenas módulo compras
HR:               Apenas módulo equipe
Operator:         Apenas dashboard read-only + operações básicas
Viewer:           Apenas leitura de tudo
```

### 4.3 Proteção de Rotas
- `middleware.ts` valida JWT
- Routes `/dashboard/*` precisam de auth
- Routes `/login`, `/signup` precisam de SEM auth
- Admin routes `(/admin/*)` precisam de `admin_master`

---

## 5️⃣ FLUXO DE DADOS

```
User Action
    ↓
React Component (Form)
    ↓
React Hook Form + Zod Validation
    ↓
API Route / Server Action / Supabase Client
    ↓
Supabase (com RLS)
    ↓
PostgreSQL
    ↓
Response → TanStack Query Cache → UI Update
```

---

## 6️⃣ INTEGRAÇÃO OPENAI

### 6.1 Funcionalidades
- Analisar CMV
- Sugerir preço de venda
- Sugerir lista de compras
- Identificar produtos parados
- Chat assistente

### 6.2 Segurança
- API Key no `.env` (nunca expor)
- Validação de input antes de chamar
- Rate limiting
- Logs de uso
- Custo monitorado

---

## 7️⃣ DEPLOYMENT

### 7.1 Netlify
- Next.js 15 com App Router
- Deploy automático via git
- Variáveis de ambiente seguras
- Functions (se necessário)
- Preview deployments

### 7.2 Environments
```
Development:   localhost:3000 + Supabase DEV
Staging:       staging.delivery-expert.com + Supabase STAGING
Production:    delivery-expert.com + Supabase PROD
```

---

## 8️⃣ QUALIDADE & TESTES

### 8.1 Testes Unit (Jest)
- Utils, validators, hooks
- Coverage > 80%

### 8.2 Testes Integration
- Banco de dados
- Auth flow
- Permissões RLS

### 8.3 Testes E2E (Playwright)
- Login → Dashboard → Criar receita → Ver resultado
- Criar compra → Receber → Estoque atualizar
- Fluxo financeiro completo

### 8.4 Qualidade
- ESLint + Prettier
- TypeScript strict
- No console.logs em prod
- Tratamento de erros em tudo

---

## 9️⃣ MÉTRICAS DE SUCESSO

✅ Zero erros TypeScript  
✅ Zero erros de build  
✅ Zero vulnerabilidades  
✅ Lighthouse > 90  
✅ Testes com coverage > 80%  
✅ Tempo de resposta < 200ms  
✅ 100% das funcionalidades implementadas  
✅ RLS funcionando perfeitamente  
✅ Multi-tenant isolado  
✅ Pronto para produção  

---

## 🔟 ROADMAP DE EXECUÇÃO

### Sprint 1: Foundation (Semana 1)
- [x] Schema PostgreSQL
- [x] Supabase Auth
- [x] RLS Policies
- [x] Layout Base
- [ ] Login/Signup/Reset

### Sprint 2: Core Modules (Semana 2-3)
- [ ] Dashboard + KPIs
- [ ] Ficha Técnica
- [ ] Estoque
- [ ] Compras
- [ ] Fornecedores

### Sprint 3: Advanced (Semana 4-5)
- [ ] Financeiro
- [ ] Equipe
- [ ] Relatórios
- [ ] OpenAI Integration

### Sprint 4: Polish & Deploy (Semana 6)
- [ ] Testes completos
- [ ] Performance
- [ ] Security audit
- [ ] Deploy Netlify

---

## 📝 PADRÕES DE CÓDIGO

### TypeScript
```typescript
// Sempre tipado
interface User {
  id: string
  email: string
  role: UserRole
}

// Validators com Zod
const UserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})
```

### React Components
```typescript
// Componentes funcionais com TypeScript
interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary'
}

export const MyButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
}) => {
  return <button onClick={onClick}>{children}</button>
}
```

### Supabase Queries
```typescript
// Use types gerados
const { data, error } = await supabase
  .from('recipes')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .eq('tenant_id', tenantId)
  .order('created_at', { ascending: false })

if (error) throw error
return data as Recipe[]
```

---

## 🎯 PRÓXIMOS PASSOS

1. ✅ Criar schema PostgreSQL com RLS
2. ✅ Configurar Supabase Auth
3. ✅ Criar layout base
4. ✅ Implementar login/signup
5. ✅ Criar módulos em paralelo
6. ✅ Integrar OpenAI
7. ✅ Testes completos
8. ✅ Deploy Netlify

**Status**: Iniciando Sprint 1  
**Lead Arquiteto**: Sistema pronto ✅
