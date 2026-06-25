# 🔧 DELIVERY EXPERT® - Setup Supabase

## 1️⃣ Criar Projeto Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "New Project"
3. Preencha:
   - **Project name**: `delivery-expert`
   - **Database Password**: Salve em local seguro
   - **Region**: Escolha mais próximo (ex: São Paulo)
4. Aguarde 2-3 minutos para criar

## 2️⃣ Copiar Credenciais

Depois de criado, copie:

**Settings** → **API**
- `NEXT_PUBLIC_SUPABASE_URL` → ✅ Copiar
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → ✅ Copiar
- `SERVICE_ROLE_KEY` → ✅ Copiar

## 3️⃣ Configurar `.env.local`

Crie arquivo `.env.local` na raiz:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxxxx
OPENAI_API_KEY=sk-xxxxxxx
RESEND_API_KEY=re_xxxxxxx
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

## 4️⃣ Executar Migrations

### Opção A: SQL Editor do Supabase (Recomendado)

1. Abra Supabase → **SQL Editor**
2. Clique em **New Query**
3. Copie todo o conteúdo de `supabase/migrations/001_init_schema.sql`
4. Clique em **Run**
5. Aguarde completar

### Opção B: Supabase CLI

```bash
npm install -g supabase

supabase login
supabase projects list

supabase db push
```

## 5️⃣ Verificar Schema

1. Vá para **Table Editor** no Supabase
2. Você deve ver todas as tabelas criadas:
   - ✅ tenants
   - ✅ restaurants
   - ✅ users_profiles
   - ✅ ingredients
   - ✅ recipes
   - ✅ stock_movements
   - ✅ stock_batches
   - ✅ suppliers
   - ✅ purchases
   - ✅ purchase_items
   - ✅ price_simulations
   - ✅ financial_transactions
   - ✅ employees
   - ✅ schedules
   - ✅ days_off
   - ✅ ai_logs
   - ✅ audit_logs
   - ✅ reports
   - ✅ subscription_plans
   - ✅ subscriptions

## 6️⃣ Configurar Auth

### Email/Password

1. Supabase → **Authentication** → **Providers**
2. Certifique-se **Email** está habilitado
3. Configure templates de email (opcional)

### Google OAuth (Recomendado)

1. Vá para [Google Cloud Console](https://console.cloud.google.com)
2. Crie novo projeto
3. Ative "Google+ API"
4. Crie credenciais OAuth 2.0 (Web application)
5. Adicione URI autorizada: `https://xxxxx.supabase.co/auth/v1/callback`
6. Copie `Client ID` e `Client Secret`
7. Volte ao Supabase → **Authentication** → **Google**
8. Cole as credenciais
9. Clique "Save"

## 7️⃣ Criar Tenant Inicial

1. Supabase → **SQL Editor** → **New Query**
2. Cole:

```sql
-- Criar primeiro tenant (Admin Master)
INSERT INTO tenants (id, name, email)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'Delivery Expert Admin',
  'admin@delivery-expert.com'
) ON CONFLICT DO NOTHING;

-- Criar usuário Admin Master
INSERT INTO users_profiles (id, email, name, tenant_id, role)
VALUES (
  'admin-user-id-replace-me',
  'admin@delivery-expert.com',
  'Admin Master',
  '00000000-0000-0000-0000-000000000000',
  'admin_master'
) ON CONFLICT DO NOTHING;
```

3. Clique **Run**

## 8️⃣ Testar Conexão

```bash
npm install

npm run dev
```

Acesse `http://localhost:3000` → Deve redirecionar para `/login`

Se ver erro de conexão:
- ✅ Verifique `.env.local`
- ✅ Verifique RLS policies
- ✅ Verifique CORS no Supabase

## 9️⃣ Configurações Extras (Opcional)

### Email Resend

1. Acesse [resend.com](https://resend.com)
2. Crie conta
3. Copie `API Key`
4. Cole em `.env.local`: `RESEND_API_KEY=...`

### OpenAI

1. Acesse [openai.com](https://openai.com)
2. Vá para API Keys
3. Crie nova chave
4. Cole em `.env.local`: `OPENAI_API_KEY=...`

## 🔟 Troubleshooting

### Erro: "RLS violates access control"
- Verifique se usuário está autenticado
- Verifique tenant_id no JWT
- Revise RLS policies

### Erro: "User not found"
- Crie usuário primeiro via Supabase Auth
- Depois insira em `users_profiles`

### Erro: "CORS"
- Vá para **Settings** → **API**
- Adicione URL em "Allowed origins"

---

**Status**: ✅ Setup Completo  
**Próximo**: Criar página de login
