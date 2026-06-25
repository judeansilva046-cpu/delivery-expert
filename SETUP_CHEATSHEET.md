# ⚡ SETUP CHEATSHEET - Copie e Cole

## 🎯 30 segundos de Setup

### Windows (Batch)
```batch
cd /d "C:\Users\User\Desktop\Delivery Expert" && setup-master.bat
```

### Windows (PowerShell)
```powershell
Set-Location "C:\Users\User\Desktop\Delivery Expert"; .\setup-master.ps1
```

### Mac/Linux/WSL
```bash
cd "C:\Users\User\Desktop\Delivery Expert" && bash setup-master.sh
```

### Qualquer SO (Node.js)
```bash
cd "C:\Users\User\Desktop\Delivery Expert" && node setup-master.js
```

---

## 🔧 Opções

```bash
# Pular deploy
--skip-deploy        ou -SkipDeploy

# Apenas local (sem Netlify)
--local-only         ou -LocalOnly
```

---

## 📋 Sequência do Setup

```
1️⃣ Verificações (30 seg)
   ✓ Node.js, npm, Docker
   ✓ Instala CLIs se necessário

2️⃣ Supabase (2-3 min)
   ✓ Inicia container
   ✓ Aguarda ficar pronto
   ✓ Extrai credenciais

3️⃣ npm install (1-2 min)
   ✓ Baixa 342 pacotes

4️⃣ Build (1-2 min)
   ✓ TypeScript compilation
   ✓ Next.js build

5️⃣ Deploy Netlify (2-3 min)
   ✓ Upload para produção
   ✓ (Opcional)

📊 Total: 7-11 minutos
```

---

## 🚀 Depois do Setup

```bash
# Adicionar suas API Keys
nano .env.local

# Iniciar desenvolvimento
npm run dev

# Acessar
http://localhost:3000
```

---

## 🐛 Problemas Comuns

```bash
# Supabase não encontrado
npm install -g supabase

# Docker não rodando
# Windows/Mac: Abra Docker Desktop
# Linux: systemctl start docker

# Porta 54321 em uso
supabase stop

# Netlify não encontrado
npm install -g netlify-cli

# Limpar tudo
supabase stop && rm -rf .env.local node_modules .next
```

---

## 📁 Arquivos Criados

```
✅ .env.local           (credenciais)
✅ node_modules/        (dependências)
✅ .next/               (build)
```

---

## 📊 Tempos Estimados

| Etapa | Tempo |
|-------|-------|
| Verificações | 30s |
| Supabase | 2-3m |
| npm install | 1-2m |
| Build | 1-2m |
| Deploy | 2-3m |
| **Total** | **7-11m** |

---

## ✅ Checklist Final

- [ ] Node.js instalado (`node -v`)
- [ ] npm instalado (`npm -v`)
- [ ] Docker rodando
- [ ] Rodar script de setup
- [ ] Adicionar API Keys em `.env.local`
- [ ] `npm run dev`
- [ ] Acessar `http://localhost:3000`
- [ ] 🎉 Pronto!

---

## 🎯 Variáveis de Ambiente

```env
# Preenchidas automaticamente ✅
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Você adiciona ⬇️
OPENAI_API_KEY=sk-...
RESEND_API_KEY=re_...
```

---

## 🔍 Verificar Status

```bash
# Supabase rodando?
curl http://localhost:54321/rest/v1/health

# Netlify conectado?
netlify status

# Versões
node -v
npm -v
supabase --version
```

---

## 🛑 Parar Tudo

```bash
# Parar Supabase
supabase stop

# Remover .env.local
rm .env.local

# Remover node_modules
rm -rf node_modules

# Remover build
rm -rf .next
```

---

## 📞 Documentação

- `SETUP_README.md` - Escolha seu script
- `SETUP_AUTOMATIZADO.md` - Documentação completa
- `QUICK_START.md` - Guia rápido

---

**Faça seu setup em 1 comando!** 🚀
