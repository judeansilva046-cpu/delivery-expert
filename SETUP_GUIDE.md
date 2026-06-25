# 📋 GUIA COMPLETO DE SETUP - NETLIFY + SUPABASE

**Tempo total:** ~30 minutos  
**Status:** Pronto para começar

---

## PASSO 1: CRIAR PROJETO SUPABASE

### 1.1 Acessar Supabase
```
URL: https://app.supabase.com
Faça login com sua conta (ou crie uma)
```

### 1.2 Criar Novo Projeto
```
1. Clique em "New Project"
2. Nome do projeto: "delivery-expert-prod"
3. Database password: Gere uma senha forte
4. Região: Escolha próxima a você (ex: us-east-1)
5. Clique "Create new project" (espere 2-3 minutos)
```

### 1.3 Pegar Credenciais Supabase
Após criado, vá em:
```
Settings → API → Copy:
├─ Project URL (NEXT_PUBLIC_SUPABASE_URL)
├─ Public API Key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
└─ Service Role Key (SUPABASE_SERVICE_ROLE_KEY)

Guarde essas credenciais! (usaremos em 5 min)
```

### 1.4 Criar Tabelas no Supabase
```
1. Vá para "SQL Editor"
2. Cole o SQL abaixo (arquivo: SUPABASE_INIT.sql)
3. Execute o script
4. As tabelas serão criadas automaticamente
```

---

## PASSO 2: PREPARAR VARIÁVEIS DE AMBIENTE

### 2.1 Criar arquivo `.env.local`
```
Localização: /root/delivery-expert/.env.local

Conteúdo (substitua XXX pelas suas credenciais):

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...xxxxx

# App Config
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app

# Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX (opcional)
```

### 2.2 Verificar Conexão Localmente
```bash
cd /path/to/delivery-expert
npm run dev

Acesse: http://localhost:3000
Tente signup/login
Se funcionar → Tudo OK ✅
```

---

## PASSO 3: CRIAR PROJETO NETLIFY

### 3.1 Acessar Netlify
```
URL: https://app.netlify.com
Faça login
```

### 3.2 Conectar Repositório
```
1. Clique "Add new site"
2. Escolha "Import an existing project"
3. Conecte seu GitHub/GitLab
4. Selecione o repositório "delivery-expert"
5. Clique "Deploy site"
```

### 3.3 Configurar Variáveis de Ambiente
```
1. Vá em: Site settings → Build & deploy → Environment
2. Clique "Edit variables"
3. Cole as mesmas variáveis do .env.local:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - NEXT_PUBLIC_APP_NAME
   - NEXT_PUBLIC_APP_VERSION
   - NEXT_PUBLIC_API_URL
4. Clique "Save"
```

### 3.4 Configurar Build Settings
```
Vá em: Site settings → Build & deploy → Build settings

Build command:     npm run build
Publish directory: .next
Node version:      18.17.0 (ou maior)

Clique "Save"
```

### 3.5 Trigger Deploy
```
1. Vá para "Deploys"
2. Clique "Trigger deploy" → "Deploy site"
3. Espere ~2 minutos pelo build completo
4. Quando disser "Published" → Pronto! ✅
```

---

## PASSO 4: OBTER URL NETLIFY

Após deploy bem-sucedido:
```
Site overview → Seu URL (ex: https://delivery-expert-123.netlify.app)

Esse é seu URL público! 🎉
```

---

## PASSO 5: CONFIGURAR DOMÍNIO CUSTOMIZADO (OPCIONAL)

Se quiser `https://deliveryexpert.app`:

### 5.1 Comprar Domínio
```
Sites: Namecheap, GoDaddy, Vercel Domains
Custo: $10-15/ano
```

### 5.2 Configurar no Netlify
```
1. Site settings → Domain management
2. Clique "Add custom domain"
3. Digite seu domínio (ex: deliveryexpert.app)
4. Netlify gera records DNS
5. Vá para seu provider (Namecheap, etc)
6. Altere DNS para Netlify
7. Espere 24h pela propagação
```

---

## ✅ CHECKLIST DE CONFIGURAÇÃO

```
SUPABASE:
☐ Projeto criado
☐ Credenciais copiadas
☐ Tabelas criadas via SQL
☐ RLS policies testadas

VARIÁVEIS:
☐ .env.local criado localmente
☐ Variáveis testadas em localhost
☐ Variáveis adicionadas no Netlify

NETLIFY:
☐ Repositório conectado
☐ Variáveis de ambiente configuradas
☐ Build settings corretos
☐ Deploy bem-sucedido
☐ Site acessível

FINAL:
☐ Testar signup em produção
☐ Testar login
☐ Testar cada módulo
☐ Testar em mobile (responsividade)
```

---

## 🚨 TROUBLESHOOTING

### Erro: "Cannot connect to Supabase"
```
Solução:
1. Verifique se NEXT_PUBLIC_SUPABASE_URL está correto
2. Verifique se NEXT_PUBLIC_SUPABASE_ANON_KEY está correto
3. Teste em localhost primeiro: npm run dev
4. Vá para Supabase → SQL Editor → Teste query simples
```

### Erro: "Build failed on Netlify"
```
Solução:
1. Clique no deploy falho
2. Veja os logs do build
3. Erros comuns:
   - Falta variável: adicione em Site settings → Environment
   - Node version: atualize para 18+
   - Dependências: rode npm ci localmente
```

### Erro: "RLS policy denied"
```
Solução:
1. Vá para Supabase → SQL Editor
2. Verifique se as RLS policies estão ativas
3. Execute: SELECT * FROM auth.users;
4. Se erro → reinicie o projeto Supabase
```

### Erro: "Domain não resolve"
```
Solução:
1. Espere 24-48 horas pela propagação DNS
2. Teste com: nslookup deliveryexpert.app
3. Verifique se todos os 4 records DNS foram adicionados
```

---

## 📞 SUPORTE

Se encontrar problemas:

**Netlify Docs:** https://docs.netlify.com  
**Supabase Docs:** https://supabase.com/docs  
**Next.js Docs:** https://nextjs.org/docs

---

*Setup Guide: 2026-06-24*  
*Tempo estimado: 30 minutos*  
*Dificuldade: Fácil ✅*
