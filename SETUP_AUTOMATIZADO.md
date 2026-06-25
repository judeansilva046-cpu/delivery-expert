# 🚀 DELIVERY EXPERT - SETUP AUTOMATIZADO

## Overview

Este projeto inclui **dois scripts de setup automatizado completo** que configuram 100% do projeto em um único comando, sem necessidade de interações manuais ou login.

### O que os scripts fazem:

✅ Instala Supabase CLI e Netlify CLI (se necessário)  
✅ Inicia Supabase localmente  
✅ Aguarda Supabase ficar pronto (com retry automático)  
✅ Extrai credenciais automaticamente  
✅ Cria `.env.local` com todas as variáveis  
✅ Aplica migrations do banco de dados  
✅ Faz `npm install`  
✅ Faz `npm run build`  
✅ Faz deploy em Netlify (opcional)  
✅ Trata erros e fornece feedback visual em cada passo

---

## ⚡ Quick Start (30 segundos)

### Opção 1: Bash (Linux/Mac/WSL)

```bash
# Copie e cole no terminal:
cd "C:\Users\User\Desktop\Delivery Expert" && bash setup-master.sh
```

### Opção 2: Node.js (Windows/Mac/Linux)

```bash
# Copie e cole no terminal:
cd "C:\Users\User\Desktop\Delivery Expert" && node setup-master.js
```

---

## 📖 Uso Detalhado

### Script Bash

#### Uso básico
```bash
bash setup-master.sh
```

#### Setup sem deploy
```bash
bash setup-master.sh --skip-deploy
```

#### Setup local apenas (sem Netlify)
```bash
bash setup-master.sh --local-only
```

---

### Script Node.js

#### Uso básico
```bash
node setup-master.js
```

#### Setup sem deploy
```bash
node setup-master.js --skip-deploy
```

#### Setup local apenas (sem Netlify)
```bash
node setup-master.js --local-only
```

#### Ver ajuda
```bash
node setup-master.js --help
```

---

## 🎯 O que acontece em cada etapa

### 1️⃣ Verificações Iniciais (30 segundos)
- Verifica Node.js e npm
- Verifica package.json
- Instala Supabase CLI (se necessário)
- Instala Netlify CLI (se necessário)

**Output esperado:**
```
▶ 🔍 VERIFICAÇÕES INICIAIS

  ► Verificando Node.js...
✅ Node.js v20.0.0
  ► Verificando npm...
✅ npm 10.0.0
  ► Verificando Supabase CLI...
✅ Supabase CLI disponível
```

### 2️⃣ Supabase Setup (2-3 minutos)
- Inicia Supabase Docker container
- Aguarda ficar pronto (retry automático)
- Extrai credenciais
- Cria `.env.local`
- Aplica migrations

**Output esperado:**
```
▶ 🗄️  SUPABASE SETUP

  ► Iniciando Supabase localmente...
✅ Supabase iniciado
  ► Aguardando Supabase ficar pronto...
✅ Supabase está pronto
  ► Criando arquivo .env.local...
✅ .env.local criado com sucesso
  ► Aplicando migrations...
✅ Migrations aplicadas com sucesso
✅ Supabase configurado com sucesso
```

### 3️⃣ Dependências NPM (1-2 minutos)
- Executa `npm install`

**Output esperado:**
```
▶ 📦 INSTALANDO DEPENDÊNCIAS

  ► Executando npm install...
added 342 packages in 45s
✅ Dependências instaladas com sucesso
```

### 4️⃣ Build (1-2 minutos)
- Executa `npm run build`
- TypeScript compilation
- Next.js build

**Output esperado:**
```
▶ 🔨 BUILD DO PROJETO

  ► Executando npm run build...
  Compiling /app...
✓ Build successful
✅ Build realizado com sucesso
```

### 5️⃣ Deploy (Opcional) (2-3 minutos)
- Verifica autenticação Netlify
- Faz deploy para produção

**Output esperado:**
```
▶ 🚀 DEPLOY NETLIFY

  ► Verificando autenticação Netlify...
✅ Autenticação Netlify OK
  ► Fazendo deploy para Netlify...
✅ Deploy realizado com sucesso

▶ ✅ DEPLOY COMPLETO

🎉 Aplicação deployada com sucesso!

  URL: https://delivery-expert.netlify.app
  
  Variáveis de ambiente ainda precisam ser configuradas...
```

### 6️⃣ Resumo Final
- Lista versões instaladas
- Mostra arquivos criados
- Próximos passos

**Output esperado:**
```
▶ 📋 RESUMO

Versões:
  Node.js: v20.0.0
  npm: 10.0.0
  Supabase: 1.0.0

Arquivos criados:
  ✅ .env.local
  ✅ node_modules
  ✅ .next (build)

Próximos passos:
  1. Configurar variáveis de ambiente em .env.local
  2. Executar: npm run dev
  3. Acessar: http://localhost:3000

✅ Setup completo!
```

---

## 📝 Estrutura dos Scripts

### Bash (setup-master.sh)
```
setup-master.sh
├── Verificações Iniciais
│   ├── Node.js
│   ├── npm
│   ├── package.json
│   ├── Supabase CLI
│   └── Netlify CLI
├── Supabase Setup
│   ├── Iniciar container
│   ├── Aguardar prontos
│   ├── Extrair credenciais
│   └── Aplicar migrations
├── Dependências
│   └── npm install
├── Build
│   └── npm run build
├── Deploy (Opcional)
│   ├── Autenticação Netlify
│   └── netlify deploy --prod
└── Resumo Final
```

### Node.js (setup-master.js)
```
setup-master.js
├── Parse Arguments
├── Verificações Iniciais
│   ├── Node.js
│   ├── npm
│   ├── package.json
│   ├── Supabase CLI
│   └── Netlify CLI
├── Supabase Setup
│   ├── Iniciar container
│   ├── Aguardar prontos (com retry)
│   ├── Extrair credenciais
│   └── Aplicar migrations
├── Dependências
│   └── npm install
├── Build
│   └── npm run build
├── Deploy (Opcional)
│   ├── Autenticação Netlify
│   └── netlify deploy --prod
└── Resumo Final
```

---

## 🛡️ Tratamento de Erros

Ambos os scripts tratam os seguintes cenários:

### Supabase não inicia
```
❌ ERRO: Falha ao iniciar Supabase
Supabase será parado e o script sairá com código 1
```

### Timeout esperando Supabase
```
⚠️  Timeout esperando Supabase (após 30 tentativas)
Supabase será parado e o script sairá com código 1
```

### npm install falhar
```
❌ ERRO: Falha ao instalar dependências
Script sairá com código 1
```

### Build falhar
```
❌ ERRO: Falha ao fazer build
Script sairá com código 1
```

### Deploy falhar
```
❌ ERRO: Falha ao fazer deploy
Script sairá com código 1
```

---

## 📋 Variáveis de Ambiente

O script cria automaticamente `.env.local` com:

```env
# Supabase (preenchido automaticamente)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Você precisa preencher
OPENAI_API_KEY=
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Após o setup, você pode adicionar:**
- `OPENAI_API_KEY` - Para funcionalidades de IA
- `RESEND_API_KEY` - Para envio de emails

---

## 🚀 Próximos Passos

### 1. Editar `.env.local`
```bash
# Adicionar suas chaves de API
OPENAI_API_KEY=sk-...
RESEND_API_KEY=re_...
```

### 2. Iniciar desenvolvimento
```bash
npm run dev
```

### 3. Acessar aplicação
```
http://localhost:3000
```

### 4. Deploy em produção
```bash
# Com Netlify
netlify deploy --prod

# Ou com seu provider preferido
vercel deploy --prod
```

---

## 🔍 Troubleshooting

### Erro: "supabase: command not found"
```bash
# Instalar manualmente
npm install -g supabase
```

### Erro: "netlify: command not found"
```bash
# Instalar manualmente
npm install -g netlify-cli
```

### Erro: "Docker daemon is not running"
```bash
# Iniciar Docker Desktop (Mac/Windows)
# Ou Docker service (Linux)
systemctl start docker
```

### Erro: "Port 54321 already in use"
```bash
# Parar Supabase existente
supabase stop

# E tentar novamente
bash setup-master.sh
```

### Erro: ".env.local já existe"
```
O script perguntará se você quer recriar
Responda 's' para sim, 'n' para não
```

### Erro de autenticação Netlify
```bash
# Fazer login manual
netlify login --web

# E tentar deploy novamente
netlify deploy --prod
```

---

## 📊 Tempo Estimado

| Etapa | Tempo |
|-------|-------|
| Verificações | 30 seg |
| Supabase | 2-3 min |
| npm install | 1-2 min |
| Build | 1-2 min |
| Deploy | 2-3 min |
| **Total** | **7-11 min** |

(Deploy é opcional, sem deploy = 5-8 min)

---

## 🎯 Características dos Scripts

### Bash (setup-master.sh)
- ✅ Totalmente funcional
- ✅ Sem dependências externas (apenas ferramentas CLI)
- ✅ Suporta Linux, Mac, WSL
- ✅ Cores e formatação visual
- ✅ Tratamento robusto de erros
- ⚠️ Requer bash 4+

### Node.js (setup-master.js)
- ✅ Totalmente funcional
- ✅ Funciona em Windows, Mac, Linux
- ✅ Sem dependências externas (apenas built-in modules)
- ✅ Cores e formatação visual
- ✅ Tratamento robusto de erros
- ✅ Interatividade com readline
- ✅ Melhor compatibilidade cross-platform

---

## 🔒 Segurança

### O script:
- ✅ Não envia credenciais para servidores remotos
- ✅ Não faz login automático (você controla isso)
- ✅ Armazena credenciais apenas localmente em `.env.local`
- ✅ Não commit `.env.local` para Git (verificar `.gitignore`)

### O que fazer:
```bash
# Verificar que .env.local está no .gitignore
grep "\.env.local" .gitignore

# Nunca fazer commit de credenciais
git add -A
git commit -m "seu commit"
```

---

## 📞 Suporte

Se encontrar problemas:

1. **Verificar logs do script**
   - Observe mensagens de erro coloridas

2. **Parar Supabase**
   ```bash
   supabase stop
   ```

3. **Limpar e tentar novamente**
   ```bash
   rm -rf .env.local node_modules .next
   bash setup-master.sh
   ```

4. **Verificar pré-requisitos**
   - Node.js 18+
   - Docker rodando
   - Conexão com internet

---

## 📄 Licença

Estes scripts são parte do Delivery Expert.

---

**Última atualização**: 2024-12-24  
**Versão**: 1.0.0
