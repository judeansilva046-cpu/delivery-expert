# 🚀 START HERE - SETUP DELIVERY EXPERT EM 1 COMANDO

## ⚡ TL;DR (Muito Longo; Não Li)

**Copie e cole UM destes comandos no terminal:**

### Windows (Batch - Recomendado)
```
setup-master.bat
```

### Mac/Linux/WSL
```
bash setup-master.sh
```

### Qualquer Sistema
```
node setup-master.js
```

### Windows PowerShell
```
.\setup-master.ps1
```

**Pronto! O setup faz todo o resto automaticamente.** ✅

---

## 🎯 O Script Faz:

1. ✅ Verifica Node.js, npm, Docker
2. ✅ Instala Supabase CLI e Netlify CLI se necessário
3. ✅ Inicia Supabase localmente
4. ✅ Extrai credenciais automaticamente
5. ✅ Cria `.env.local`
6. ✅ Aplica migrations
7. ✅ Instala dependências (`npm install`)
8. ✅ Faz build (`npm run build`)
9. ✅ Deploy em Netlify (opcional)

**Tempo total: 7-11 minutos**

---

## 📋 Pré-requisitos

- Node.js 18+
- npm 8+
- Docker rodando
- Conexão com internet

Se algum faltar, o script dirá exatamente o que instalar!

---

## 🎯 Próximos Passos Após Setup

```bash
# 1. Adicionar suas API Keys
nano .env.local

# 2. Iniciar desenvolvimento
npm run dev

# 3. Acessar
http://localhost:3000
```

---

## 📁 Arquivos de Documentação

### Para Começar Rápido
- **`QUICK_START.md`** - 5 minutos, comandos prontos
- **`SETUP_CHEATSHEET.md`** - Referência rápida

### Para Entender Melhor
- **`SETUP_README.md`** - Índice de todos os scripts
- **`SETUP_AUTOMATIZADO.md`** - Documentação completa
- **`SCRIPTS_SUMMARY.txt`** - Resumo em texto simples

### Os Scripts
- **`setup-master.bat`** - Windows (Batch)
- **`setup-master.ps1`** - Windows (PowerShell)
- **`setup-master.sh`** - Mac/Linux/WSL (Bash)
- **`setup-master.js`** - Qualquer OS (Node.js)

---

## 🛠️ Opções Avançadas

### Pular Deploy (apenas local)
```bash
bash setup-master.sh --skip-deploy
node setup-master.js --skip-deploy
.\setup-master.ps1 -SkipDeploy
setup-master.bat --skip-deploy
```

### Apenas Setup Local (sem Netlify)
```bash
bash setup-master.sh --local-only
node setup-master.js --local-only
.\setup-master.ps1 -LocalOnly
setup-master.bat --local-only
```

---

## 🔥 Qual Usar?

| Sistema | Comando |
|---------|---------|
| **Windows** | `setup-master.bat` |
| **Mac** | `bash setup-master.sh` |
| **Linux** | `bash setup-master.sh` |
| **WSL** | `bash setup-master.sh` |
| **Qualquer** | `node setup-master.js` |

---

## ❓ Perguntas Rápidas

**P: Posso usar qualquer script?**
R: Sim, todos fazem a mesma coisa. Use o recomendado para seu SO.

**P: Preciso fazer login em algo?**
R: Sim, apenas Netlify no navegador (muito simples).

**P: Quanto tempo leva?**
R: 7-11 minutos com deploy, 5-8 sem deploy.

**P: E se der erro?**
R: Os scripts mostram exatamente o que fazer.

**P: Posso reexecutar?**
R: Sim! O script pergunta se quer sobrescrever `.env.local`.

---

## 📊 Sequência do Setup

```
1. Verificações (30 seg)
   └─ Node.js, npm, Docker, CLIs

2. Supabase (2-3 min)
   └─ Container + Credenciais + Migrations

3. npm install (1-2 min)
   └─ 342 pacotes

4. Build (1-2 min)
   └─ TypeScript + Next.js

5. Deploy Netlify (2-3 min, opcional)
   └─ Upload para produção

TOTAL: 7-11 minutos ⏱️
```

---

## 🚀 Começar Agora

**1 passo:** Cole um comando acima no terminal  
**2 passo:** Aguarde 7-11 minutos  
**3 passo:** `npm run dev`  
**4 passo:** Abra `http://localhost:3000`  

**Pronto! Você está desenvolvendo!** 🎉

---

## 📞 Precisa de Ajuda?

1. **Erro durante setup?**
   → Leia `SETUP_AUTOMATIZADO.md`

2. **Qual script usar?**
   → Leia `SETUP_README.md`

3. **Referência rápida?**
   → Leia `SETUP_CHEATSHEET.md`

4. **Quick start?**
   → Leia `QUICK_START.md`

---

## ✅ Checklist Final

- [ ] Abrir terminal no diretório do projeto
- [ ] Escolher um script acima
- [ ] Colar comando no terminal
- [ ] Aguardar 7-11 minutos
- [ ] Adicionar API Keys em `.env.local`
- [ ] Executar `npm run dev`
- [ ] Acessar `http://localhost:3000`
- [ ] 🎉 Sucesso!

---

**Agora escolha seu comando e comece!** 🚀

---

Última atualização: 2024-12-24  
Versão: 1.0.0
