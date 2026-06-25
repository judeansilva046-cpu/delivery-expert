# 🚀 Delivery Expert® - Gestão Inteligente para Restaurantes

## 📋 Visão Geral

**Delivery Expert®** é uma plataforma SaaS premium, escalável e pronta para produção, desenvolvida com:

- **Next.js 15** + TypeScript
- **Supabase** (PostgreSQL + Auth + RLS)
- **Tailwind CSS** + Shadcn/UI
- **React Hook Form** + Zod
- **TanStack Query** (React Query)
- **Recharts** para gráficos
- **OpenAI API** para IA Assistente
- **Resend** para email
- **Netlify** para deploy

---

## ✅ O QUE FOI IMPLEMENTADO (Sprint 1)

### 1. **Arquitetura & Banco de Dados**
- ✅ Schema PostgreSQL completo com 20+ tabelas
- ✅ RLS (Row Level Security) em todas as tabelas
- ✅ Multi-tenant com isolamento total
- ✅ Índices e constraints otimizados
- ✅ Triggers para auditoria

### 2. **Autenticação & Autorização**
- ✅ Supabase Auth (Email/Password + Google OAuth)
- ✅ JWT automaticamente
- ✅ 9 roles com permissões específicas
- ✅ Middleware de proteção de rotas

### 3. **Interface & Layout**
- ✅ **Dark Theme Premium** com glassmorphism
- ✅ Sidebar responsiva com navegação
- ✅ Header com menu do usuário
- ✅ Design system completo

### 4. **Páginas de Autenticação**
- ✅ **Login** em português (email/senha/Google)
- ✅ **Cadastro** com validação completa
- ✅ **Recuperação de Senha** (reset email)
- ✅ Validação com Zod
- ✅ Feedback com Toasts

### 5. **Dashboard**
- ✅ Page principal com KPIs
- ✅ Card de faturamento do dia
- ✅ Card de lucro estimado
- ✅ Card de CMV
- ✅ Alertas de estoque baixo
- ✅ Compras pendentes
- ✅ Produtos próximos do vencimento
- ✅ Gráficos (Revenue vs Expenses, CMV Distribution)
- ✅ Tabela de principais receitas

### 6. **Componentes & Utilidades**
- ✅ Componentes UI base (Button, Input, Label, Card, Toast, etc)
- ✅ Hooks customizados (useAuth, useToast, etc)
- ✅ Utilitários (formatCurrency, formatDate, validators, etc)
- ✅ Tipos TypeScript completos

---

## 🚀 COMO COMEÇAR

### 1️⃣ **Pré-requisitos**
```bash
# Node.js 18+
# npm ou yarn
# Conta no Supabase (supabase.com)
# Conta no OpenAI (para IA Assistant - opcional)
# Conta no Resend (para emails - opcional)
```

### 2️⃣ **Clonar & Instalar**
```bash
cd "C:\Users\User\Desktop\Delivery Expert"

npm install
```

### 3️⃣ **Configurar Supabase**
1. Acesse https://supabase.com e crie um projeto
2. Copie `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Abra Supabase → **SQL Editor**
4. Cole todo o conteúdo de `supabase/migrations/001_init_schema.sql`
5. Clique **Run**
6. Aguarde completar ✅

### 4️⃣ **Configurar .env.local**
```bash
# Copie .env.example para .env.local
cp .env.example .env.local

# Preencha com suas credenciais:
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxxxx
OPENAI_API_KEY=sk-xxxxxxx (opcional)
RESEND_API_KEY=re_xxxxxxx (opcional)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### 5️⃣ **Rodar Localmente**
```bash
npm run dev
```

Acesse: http://localhost:3000

Você será redirecionado para `/login` automaticamente.

### 6️⃣ **Criar Primeira Conta**
1. Clique em "Cadastre-se"
2. Preencha: Nome, Email, Restaurante, Senha
3. Clique em "Criar conta"
4. Verifique seu email (confirmação)
5. Volte para login
6. Faça login com suas credenciais
7. 🎉 Bem-vindo ao dashboard!

---

## 📁 ESTRUTURA DO PROJETO

```
delivery-expert/
├── app/                          # Next.js 15 App Router
│   ├── (auth)/                   # Grupo de autenticação
│   │   ├── login/
│   │   ├── signup/
│   │   └── reset-password/
│   ├── (dashboard)/              # Grupo do dashboard
│   │   ├── layout.tsx            # Layout com sidebar
│   │   ├── dashboard/
│   │   ├── recipes/
│   │   ├── pricing/
│   │   ├── inventory/
│   │   ├── purchases/
│   │   ├── suppliers/
│   │   ├── team/
│   │   ├── finance/
│   │   ├── reports/
│   │   ├── assistant/
│   │   ├── settings/
│   │   └── admin/
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Redirect automático
│   ├── providers.tsx             # Providers globais
│   └── globals.css               # Estilos globais
│
├── components/
│   ├── ui/                       # Shadcn/UI base
│   ├── layout/                   # Sidebar, Header, Footer
│   ├── forms/                    # Formulários
│   └── modules/                  # Componentes de módulos
│
├── lib/
│   ├── supabase/                 # Supabase client & server
│   ├── utils.ts                  # Utilitários gerais
│   ├── validators.ts             # Validações Zod
│   ├── constants.ts              # Constantes
│   └── errors.ts                 # Tratamento de erros
│
├── types/
│   └── index.ts                  # Tipos TypeScript
│
├── hooks/
│   ├── use-auth.ts
│   ├── use-restaurant.ts
│   └── use-toast.ts
│
├── supabase/
│   └── migrations/
│       └── 001_init_schema.sql   # Schema PostgreSQL
│
├── public/                       # Assets estáticos
├── .env.example                  # Exemplo de env
├── ARCHITECTURE.md               # Documentação arquitetura
└── SUPABASE_SETUP.md            # Guia setup Supabase
```

---

## 🔄 PRÓXIMOS PASSOS (Sprint 2-4)

### Sprint 2: Módulos Core
- [ ] **Ficha Técnica** (Recipes) - CRUD completo
- [ ] **Estoque** (Inventory) - Movimentações
- [ ] **Compras** (Purchases) - Pedidos de compra
- [ ] **Fornecedores** (Suppliers) - Gestão fornecedores

### Sprint 3: Funcionalidades Avançadas
- [ ] **Financeiro** (Finance) - Fluxo de caixa
- [ ] **Equipe** (Team) - RH + escalas
- [ ] **Relatórios** (Reports) - Exportar PDF/Excel
- [ ] **OpenAI Integration** - Assistente IA

### Sprint 4: Qualidade & Deploy
- [ ] Testes Unit (Jest)
- [ ] Testes E2E (Playwright)
- [ ] Performance (Lighthouse)
- [ ] Security audit
- [ ] Deploy Netlify

---

## 🛠️ COMANDOS ÚTEIS

```bash
# Desenvolvimento
npm run dev              # Rodar servidor local
npm run build            # Build para produção
npm start               # Iniciar servidor produção

# Qualidade
npm run lint            # ESLint
npm run typecheck       # TypeScript check
npm run format          # Prettier
npm test                # Jest (unit tests)
npm run test:e2e        # Playwright (E2E tests)

# Supabase
supabase login          # Autenticar
supabase start          # Local stack
supabase db push        # Push migrations
supabase db pull        # Pull schema
```

---

## 🔐 SEGURANÇA

- ✅ Supabase Auth (JWT)
- ✅ RLS em todas as tabelas
- ✅ Validação Zod
- ✅ Sanitização de inputs
- ✅ CORS configurado
- ✅ HTTPS obrigatório (produção)
- ✅ Rate limiting (planned)
- ✅ LGPD ready (planned)

---

## 📊 DATABASE

### Tabelas Principais
- `tenants` - Organizações
- `restaurants` - Restaurantes
- `users_profiles` - Usuários
- `recipes` - Fichas técnicas
- `ingredients` - Ingredientes
- `stock_movements` - Movimentações
- `purchases` - Compras
- `suppliers` - Fornecedores
- `financial_transactions` - Financeiro
- `employees` - Equipe
- `ai_logs` - Logs IA
- `audit_logs` - Auditoria

### RLS (Row Level Security)
Todos os dados são isolados por `tenant_id` e `restaurant_id`. Usuários veem apenas seus próprios dados.

```sql
-- Exemplo de RLS Policy
CREATE POLICY "Users see their tenant data"
  ON recipes
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users_profiles 
      WHERE users_profiles.id = auth.uid()
    )
  );
```

---

## 🎨 DESIGN SYSTEM

### Cores
- **Roxo Principal**: #7C5CFF
- **Roxo Escuro**: #5B3DF5
- **Fundo Escuro**: #0F172A
- **Preto Premium**: #111827
- **Branco**: #FFFFFF
- **Cinza**: #E5E7EB

### Tipografia
- Fonte: Inter (Google Fonts)
- Headings: Bold
- Body: Regular
- Small: Medium

### Componentes
- Dark theme com glassmorphism
- Sombras suaves
- Animações fluidas
- Responsivo mobile-first

---

## 📱 RESPONSIVIDADE

- ✅ Mobile (375px) - 100%
- ✅ Tablet (768px) - 100%
- ✅ Desktop (1920px) - 100%

Testado em:
- iOS Safari
- Android Chrome
- Desktop Chrome/Firefox/Safari

---

## 🚀 DEPLOY

### Netlify
```bash
# 1. Push para GitHub
git add .
git commit -m "Initial commit"
git push origin main

# 2. Conectar Netlify
# - Acesse app.netlify.com
# - Conecte seu repositório
# - Configure build command: npm run build
# - Configure start command: npm start
# - Adicione variáveis de ambiente
# - Deploy automático a cada push!
```

### Variáveis de Produção
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
RESEND_API_KEY
NEXT_PUBLIC_APP_URL=https://seu-dominio.com
NODE_ENV=production
```

---

## 🐛 TROUBLESHOOTING

### Erro: "RLS violates access control"
- Verifique se usuário está autenticado
- Verifique `tenant_id` no token JWT
- Revise RLS policies

### Erro: "Cannot find module"
```bash
npm install
npm run build
```

### Erro: "CORS"
- Adicione URL em Supabase → Settings → API → Allowed origins

### Erro: "User not found"
- Crie usuário via Supabase Auth
- Depois insira em `users_profiles`

---

## 📞 SUPORTE

Precisa de ajuda?
1. Verifique a documentação em `ARCHITECTURE.md`
2. Verifique `SUPABASE_SETUP.md`
3. Consulte console do browser (F12)
4. Verifique logs no Supabase

---

## 📝 LICENÇA

Proprietary © 2025 Delivery Expert®

---

**Status**: 🚀 Em Desenvolvimento  
**Versão**: 1.0.0-alpha  
**Última atualização**: 2025-06-24  

Feito com ❤️ para restaurantes
