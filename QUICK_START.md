# ⚡ QUICK START - SETUP AUTOMATIZADO

## 🎯 Comece em 30 segundos

Copie e cole **UM** destes comandos no seu terminal:

### Para Windows (PowerShell)
```powershell
cd "C:\Users\User\Desktop\Delivery Expert"; .\setup-master.ps1
```

### Para Mac/Linux/WSL (Bash)
```bash
cd "C:\Users\User\Desktop\Delivery Expert" && bash setup-master.sh
```

### Para Qualquer Sistema (Node.js)
```bash
cd "C:\Users\User\Desktop\Delivery Expert" && node setup-master.js
```

**E pronto!** O setup automatizado faz tudo por você. ✅

---

## 📋 O que cada script faz

### ✅ Automaticamente

1. **Verifica pré-requisitos** (Node.js, npm, Docker)
2. **Instala CLIs** se necessário (Supabase, Netlify)
3. **Inicia Supabase** localmente com Docker
4. **Aguarda** Supabase ficar pronto (com retry)
5. **Extrai credenciais** automaticamente
6. **Cria `.env.local`** com todas as variáveis
7. **Aplica migrations** do banco de dados
8. **Instala dependências** (npm install)
9. **Faz build** (npm run build)
10. **Faz deploy** em Netlify (ou apenas local)

### ❌ Sem necessidade de

- Login manual em serviços
- Copiar/colar credenciais
- Configurar variáveis manualmente
- Rodar múltiplos comandos

---

## 🔧 Opções Avançadas

### Setup sem Deploy
Se você quer apenas setup local:

**Windows:**
```powershell
.\setup-master.ps1 -SkipDeploy
```

**Mac/Linux/WSL:**
```bash
bash setup-master.sh --skip-deploy
```

**Node.js (qualquer OS):**
```bash
node setup-master.js --skip-deploy
```

### Setup Totalmente Local
Sem Netlify, apenas setup e build:

**Windows:**
```powershell
.\setup-master.ps1 -LocalOnly
```

**Mac/Linux/WSL:**
```bash
bash setup-master.sh --local-only
```

**Node.js:**
```bash
node setup-master.js --local-only
```

---

## 🖥️ Qual script usar?

| Sistema | Recomendado | Alternativa |
|---------|-------------|-------------|
| **Windows** | `setup-master.ps1` | `node setup-master.js` |
| **Mac** | `bash setup-master.sh` | `node setup-master.js` |
| **Linux** | `bash setup-master.sh` | `node setup-master.js` |
| **WSL** | `bash setup-master.sh` | `node setup-master.js` |

> **Nota:** Node.js funciona em todos os sistemas sem problemas

---

## 📊 Tempo de Execução

| Etapa | Tempo |
|-------|-------|
| Verificações | 30 seg |
| Supabase | 2-3 min |
| npm install | 1-2 min |
| Build | 1-2 min |
| Deploy | 2-3 min |
| **Total** | **7-11 min** |

(Sem deploy: 5-8 min)

---

## 📝 Pré-requisitos

✅ **Obrigatório:**
- Node.js 18+ (verificar: `node -v`)
- npm 8+ (verificar: `npm -v`)
- Docker rodando (para Supabase)
- Conexão com internet

⚠️ **Para Deploy:**
- Conta Netlify (gratuita em netlify.com)

---

## 🚀 O que fazer após setup

### 1. Adicionar suas API Keys
```bash
# Editar .env.local
nano .env.local
# ou use seu editor favorito

# Adicionar:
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

---

## ❌ Se algo der errado

### Problema: "supabase: command not found"
```bash
npm install -g supabase
```

### Problema: "Docker daemon is not running"
**Windows/Mac:** Abra Docker Desktop  
**Linux:** `systemctl start docker`

### Problema: "Port 54321 already in use"
```bash
supabase stop
# Depois tente novamente
```

### Problema: "netlify: command not found"
```bash
npm install -g netlify-cli
```

### Para limpar e recomeçar
```bash
supabase stop
rm -rf .env.local node_modules .next
# E rode o script novamente
```

---

## 📞 Precisa de ajuda?

Verifique o arquivo de documentação completa:
- **Bash**: Ver `SETUP_AUTOMATIZADO.md`
- **Node.js**: Ver `SETUP_AUTOMATIZADO.md`
- **PowerShell**: Ver `SETUP_AUTOMATIZADO.md`

---

## 🎯 Estrutura do Projeto Após Setup

```
Delivery Expert/
├── .env.local                  # ✅ Criado (credenciais)
├── node_modules/              # ✅ Criado (dependências)
├── .next/                      # ✅ Criado (build)
├── setup-master.sh             # Script Bash
├── setup-master.js             # Script Node.js
├── setup-master.ps1            # Script PowerShell
├── package.json                # (já existia)
├── tsconfig.json               # (já existia)
└── ...
```

---

## 🎉 Pronto!

Agora você tem:
- ✅ Supabase rodando localmente
- ✅ Banco de dados configurado
- ✅ Projeto Next.js pronto
- ✅ Build completo
- ✅ (Opcional) Deployado em Netlify

**Próximo passo:** `npm run dev` e comece a desenvolver!

---

**Documentação completa:** [SETUP_AUTOMATIZADO.md](./SETUP_AUTOMATIZADO.md)
