# Guia de Integração dos Módulos

## 1. Preparação do Projeto

### 1.1 Verificar Dependências
```bash
npm install
npm list @tanstack/react-query zod react-hook-form recharts sonner
```

Todas as dependências já estão no `package.json`.

### 1.2 Estrutura de Pastas
```
✅ app/(dashboard)/dashboard/pricing/
✅ app/(dashboard)/dashboard/settings/
✅ app/(dashboard)/dashboard/admin/
✅ components/modules/pricing/
✅ components/modules/settings/
✅ components/modules/admin/
✅ lib/validators/pricing.ts
✅ lib/validators/settings.ts
✅ lib/validators/admin.ts
✅ __tests__/pricing.test.ts
✅ __tests__/settings.test.ts
✅ __tests__/admin.test.ts
```

---

## 2. Setup do Supabase

### 2.1 Executar Migrations
1. Acesse Supabase Dashboard
2. Vá em: SQL Editor
3. Cole o conteúdo de `SUPABASE_SETUP.sql`
4. Execute o script

Isso criará as tabelas:
- `integrations`
- `notification_settings`
- `system_settings`

### 2.2 Verificar RLS
Certifique-se que RLS está habilitado nas tabelas:
```sql
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('integrations', 'notification_settings', 'system_settings');
```

### 2.3 Inserir Dados Iniciais
```sql
-- Insert default system settings
INSERT INTO system_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- Verificar
SELECT * FROM system_settings WHERE id = 1;
```

---

## 3. Configurar Ambiente

### 3.1 Variáveis de Ambiente (.env.local)
```env
# Já deve estar configurado
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Para Pricing/Checkout
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx

# Para Google Analytics (opcional)
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

---

## 4. Integração no Layout

### 4.1 Adicionar Links no Sidebar/Menu

```typescript
// components/sidebar.tsx (ou seu menu component)

import { DollarSign, Settings, Shield } from 'lucide-react'

export const menuItems = [
  // ... outros items
  {
    href: '/dashboard/pricing',
    label: 'Precificação',
    icon: DollarSign,
    roles: ['owner', 'manager', 'finance'],
  },
  {
    href: '/dashboard/settings',
    label: 'Configurações',
    icon: Settings,
    roles: ['owner', 'manager'],
  },
  {
    href: '/dashboard/admin',
    label: 'Admin Panel',
    icon: Shield,
    roles: ['admin_master'],
  },
]
```

### 4.2 Adicionar Rotas no Next.js

As rotas já estão configuradas:
```
/dashboard/pricing
/dashboard/settings
/dashboard/admin
```

---

## 5. Autenticação & Autorização

### 5.1 Verificar useAuth Hook
```typescript
// lib/supabase/provider.tsx
export const useAuth = () => {
  const { user } = useUser()
  // Deve retornar user com:
  // - user.id
  // - user.user_metadata.restaurant_id
  // - role (do users_profiles)
}
```

### 5.2 Roles Disponíveis
```typescript
type UserRole =
  | 'admin_master'  // Acesso ao Admin Panel
  | 'owner'         // Acesso a Settings
  | 'manager'       // Acesso a Pricing e Settings
  | 'finance'       // Acesso a Pricing
  | 'stock'         // Somente leitura de Pricing
  | 'purchases'
  | 'hr'
  | 'operator'
  | 'viewer'
```

### 5.3 Verificar Permissões
O Admin Panel faz verificação:
```typescript
if (profile?.role !== 'admin_master') {
  // Mostrar erro de acesso
}
```

---

## 6. Supabase Queries

### 6.1 Query de Integrations
```typescript
// GET
const { data } = await supabase
  .from('integrations')
  .select('*')
  .eq('restaurant_id', restaurantId)

// INSERT/UPDATE
await supabase
  .from('integrations')
  .upsert({
    restaurant_id: restaurantId,
    type: 'stripe',
    enabled: true,
    api_key: 'pk_live_xxx'
  })
```

### 6.2 Query de Notification Settings
```typescript
// GET
const { data } = await supabase
  .from('notification_settings')
  .select('*')
  .eq('restaurant_id', restaurantId)
  .single()

// UPDATE
await supabase
  .from('notification_settings')
  .upsert({
    restaurant_id: restaurantId,
    stock_alerts: true,
    alert_time: '08:00'
  })
```

### 6.3 Query de System Settings (Admin Only)
```typescript
// GET
const { data } = await supabase
  .from('system_settings')
  .select('*')
  .single()

// UPDATE
await supabase
  .from('system_settings')
  .update({
    maintenance_mode: true,
    maintenance_message: 'Sistema em manutenção'
  })
  .eq('id', 1)
```

---

## 7. Testes

### 7.1 Executar Testes Unitários
```bash
npm run test

# Resultado esperado
PASS  __tests__/pricing.test.ts
PASS  __tests__/settings.test.ts
PASS  __tests__/admin.test.ts

Tests: 39 passed, 39 total
```

### 7.2 Testes de Validação
```bash
npm run test -- pricing.test.ts

# Output:
# Pricing Module
#   PriceSimulationSchema
#     ✓ should validate correct pricing data
#     ✓ should reject negative base cost
#     ✓ should reject margin > 100%
#     ✓ should allow optional costs
#   Price Calculations
#     ✓ should calculate suggested price correctly
#     ✓ should calculate profit margin correctly
```

---

## 8. Implantação (Deployment)

### 8.1 Build
```bash
npm run build
# Verifica erros de TypeScript
npm run typecheck
```

### 8.2 Lint
```bash
npm run lint
# Deve retornar 0 erros
```

### 8.3 Deploy para Vercel/Production
```bash
# Vercel (automático no push)
git add .
git commit -m "feat: add pricing, settings, admin modules"
git push

# Ou manual
vercel --prod
```

---

## 9. Monitoramento

### 9.1 Verificar Logs do Supabase
1. Dashboard Supabase
2. Logs > Edge Functions
3. Verificar execução de queries

### 9.2 Monitorar Performance
```typescript
// lib/supabase/client.ts
const supabase = createClient(url, key, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})
```

### 9.3 Erros Comuns

**Erro: "User does not have access to role"**
- Verificar se user tem `role` no `users_profiles`
- Executar RLS policies corretamente

**Erro: "Cannot read property 'restaurant_id' of undefined"**
- Verificar se `user.user_metadata.restaurant_id` está preenchido
- Adicionar fallback em useEffect

**Erro: "No rows returned"**
- Verificar se dados existem no Supabase
- Usar `.single()` apenas se garantir uma linha

---

## 10. Features Adicionais

### 10.1 Adicionar Mais Planos
```typescript
// components/modules/pricing/pricing-plans.tsx
const plans: PricingPlan[] = [
  // ... adicionar novo plano
  {
    name: 'Custom',
    price: 'Contato',
    period: 'customizado',
    // ...
  }
]
```

### 10.2 Customizar Cores do Admin
```typescript
// Mudar cores dos roles em user-management.tsx
const getRoleBadgeColor = (role: UserRole) => {
  const colors: Record<UserRole, string> = {
    admin_master: 'bg-red-500/20 text-red-400',
    // ... adicionar mais
  }
}
```

### 10.3 Adicionar Mais Integrações
```typescript
// components/modules/settings/settings-integrations.tsx
const integrationsList = [
  // ... adicionar nova integração
  {
    id: 'twilio',
    name: 'Twilio',
    description: 'Envio de SMS',
    icon: '📱',
  }
]
```

---

## 11. Troubleshooting

### Issue: Pagination não funciona
**Solução:** Verificar se `.order()` está antes de `.range()`

### Issue: Toast notifications não aparecem
**Solução:** Verificar se `Toaster` está no `layout.tsx`
```typescript
import { Toaster } from 'sonner'

export default function RootLayout() {
  return (
    <html>
      <body>
        <RootComponent />
        <Toaster />
      </body>
    </html>
  )
}
```

### Issue: Gráficos não carregam
**Solução:** Recharts precisa de ResponsiveContainer
- Verificar altura mínima (min-h-[250px])
- Verificar data array não vazio

### Issue: RLS reject inserts
**Solução:** Verificar políticas de segurança
```sql
-- Verificar policies
SELECT * FROM pg_policies 
WHERE tablename = 'integrations';
```

---

## 12. Checklist Final

- [ ] Supabase tables criadas via SUPABASE_SETUP.sql
- [ ] RLS policies ativas
- [ ] Variáveis de ambiente configuradas
- [ ] Módulos importados no layout/sidebar
- [ ] Testes passando (npm run test)
- [ ] Build sem erros (npm run build)
- [ ] Lint sem warnings (npm run lint)
- [ ] Usuário admin_master criado no Supabase
- [ ] Stripe keys configuradas (se usar checkout)
- [ ] Deployed e testado em produção

---

## 13. Suporte

Para dúvidas ou issues:
1. Verificar logs do Supabase
2. Verificar console do navegador (F12)
3. Rodar testes para validar lógica
4. Verificar RLS policies

