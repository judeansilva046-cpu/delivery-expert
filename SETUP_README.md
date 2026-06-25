# 🚀 SETUP DELIVERY EXPERT - ESCOLHA SEU SCRIPT

## 🎯 Escolha APENAS UM comando abaixo e cole no seu terminal

### 1️⃣ Windows (Recomendado) - Batch
**Simples e sem configuração, clique duplo ou:**
```batch
setup-master.bat
```
📂 Arquivo: `setup-master.bat`

---

### 2️⃣ Windows (Alternativa) - PowerShell
**Se PowerShell estiver no seu PATH:**
```powershell
.\setup-master.ps1
```
📂 Arquivo: `setup-master.ps1`

---

### 3️⃣ Mac / Linux / WSL (Recomendado) - Bash
**Terminal nativo:**
```bash
bash setup-master.sh
```
📂 Arquivo: `setup-master.sh`

---

### 4️⃣ Qualquer Sistema - Node.js
**Funciona em Windows, Mac, Linux:**
```bash
node setup-master.js
```
📂 Arquivo: `setup-master.js`

---

## ⏱️ Tempo de Execução
- **Total**: 7-11 minutos
- **Sem deploy**: 5-8 minutos

---

## 📋 O que Cada Script Faz

Todos fazem a **mesma coisa**:

| Etapa | Tempo | O que faz |
|-------|-------|----------|
| 🔍 Verificações | 30 seg | Node.js, npm, package.json, CLIs |
| 🗄️ Supabase | 2-3 min | Inicia container, aguarda, extrai credenciais |
| 📦 npm install | 1-2 min | Instala todas as dependências |
| 🔨 Build | 1-2 min | Compila TypeScript e Next.js |
| 🚀 Deploy | 2-3 min | Upload para Netlify (opcional) |

---

## 🔧 Opções Avançadas

### Pular Deploy (local apenas)
```bash
# Batch
setup-master.bat --skip-deploy

# PowerShell
.\setup-master.ps1 -SkipDeploy

# Bash
bash setup-master.sh --skip-deploy

# Node.js
node setup-master.js --skip-deploy
```

### Setup Totalmente Local
```bash
# Batch
setup-master.bat --local-only

# PowerShell
.\setup-master.ps1 -LocalOnly

# Bash
bash setup-master.sh --local-only

# Node.js
node setup-master.js --local-only
```

---

## 📊 Comparação dos Scripts

| Aspecto | Batch | PowerShell | Bash | Node.js |
|---------|-------|-----------|------|---------|
| **Windows** | ✅ Perfeito | ✅ Ótimo | ⚠️ WSL | ✅ Ótimo |
| **Mac** | ❌ Não | ❌ Não | ✅ Perfeito | ✅ Perfeito |
| **Linux** | ❌ Não | ❌ Não | ✅ Perfeito | ✅ Perfeito |
| **Facilidade** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Confiabilidade** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Funcionalidades** | ✅ Todas | ✅ Todas | ✅ Todas | ✅ Todas |

---

## ✅ Pré-requisitos

- **Node.js 18+** → Verifique: `node -v`
- **npm 8+** → Verifique: `npm -v`
- **Docker rodando** → Necessário para Supabase local
- **Conexão com internet** → Para baixar dependências

Se faltar algo, os scripts dirão exatamente o que instalar!

---

## 🎯 Recomendações por Sistema

### Windows 10/11
```
1. Melhor opção: setup-master.bat
2. Alternativa: node setup-master.js
3. Fallback: .\setup-master.ps1
```

### Mac
```
1. Melhor opção: bash setup-master.sh
2. Alternativa: node setup-master.js
```

### Linux / WSL
```
1. Melhor opção: bash setup-master.sh
2. Alternativa: node setup-master.js
```

---

## 🚀 Início Rápido

### Passo 1: Abra Terminal/Prompt na pasta do projeto
```
Windows: Clique direito > Terminal (ou PowerShell)
Mac/Linux: Terminal ou iTerm
```

### Passo 2: Cole UM comando:
```
Escolha a opção acima correspondente ao seu sistema
```

### Passo 3: Aguarde (7-11 minutos)
```
O script faz tudo automaticamente
Você pode acompanhar o progresso
```

### Passo 4: Pronto! 🎉
```
npm run dev
http://localhost:3000
```

---

## 📖 Documentação Completa

Para mais detalhes, leia:
- **QUICK_START.md** - Guia rápido (5 min)
- **SETUP_AUTOMATIZADO.md** - Documentação completa (30 min)

---

## ❓ Perguntas Frequentes

### P: Qual script é o melhor?
**R:** Todos funcionam igual. Use o recomendado para seu OS.

### P: Posso usar mais de um?
**R:** Não é necessário. Use apenas um.

### P: E se eu tiver erro?
**R:** Os scripts mostram exatamente o que fez e onde falhou.

### P: Posso reexecutar?
**R:** Sim! O script pergunta se quer sobrescrever `.env.local`

### P: Preciso fazer login em algo?
**R:** Sim, apenas no Netlify (no navegador, muito simples)

### P: E se não quiser fazer deploy?
**R:** Use a opção `--skip-deploy` ou `--local-only`

---

## 🎁 Bônus: Scripts Manuais

Se preferir fazer passo a passo:

```bash
# 1. Instalar CLIs
npm install -g supabase netlify-cli

# 2. Iniciar Supabase
supabase start

# 3. Criar .env.local (copie do exemplo)
cp .env.example .env.local

# 4. Aplicar migrations
supabase db push

# 5. Instalar dependências
npm install

# 6. Build
npm run build

# 7. Deploy (opcional)
netlify deploy --prod
```

Mas honestamente, é mais fácil usar um dos scripts! 😄

---

## 🛠️ Troubleshooting Rápido

| Problema | Solução |
|----------|---------|
| "supabase not found" | `npm install -g supabase` |
| "Docker not running" | Abra Docker Desktop |
| "Port 54321 in use" | `supabase stop` |
| "netlify not found" | `npm install -g netlify-cli` |
| ".env.local já existe" | O script pergunta se quer recriar (escolha 's') |

---

## 📞 Próximas Etapas

1. ✅ Rodar o script
2. ✅ Adicionar API Keys em `.env.local`
3. ✅ Executar `npm run dev`
4. ✅ Abrir `http://localhost:3000`
5. ✅ Começar a desenvolver!

---

## 🎯 Resumo

```
Escolha 1 comando acima
↓
Cole no terminal
↓
Aguarde 7-11 minutos
↓
🎉 Tudo configurado!
```

**Vamos começar?** 🚀

---

**Última atualização**: 2024-12-24  
**Versão**: 1.0.0
