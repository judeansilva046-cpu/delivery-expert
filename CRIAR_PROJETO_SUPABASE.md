# 🚀 CRIAR NOVO PROJETO SUPABASE

## Informações do Projeto
```
Nome: delivery-expert-prod
Senha: Judeansilva16@
Região: Americas
```

---

## PASSO 1️⃣ - Ir para Supabase

Abra este link no navegador:
```
https://supabase.com/dashboard
```

---

## PASSO 2️⃣ - Clique em "New Project"

Procure no topo ou no lado esquerdo o botão:
```
[ + New Project ]
ou
[ Novo Projeto ]
```

Clique nele.

---

## PASSO 3️⃣ - Preencher Formulário

Você verá um formulário. Preencha com:

### Campo 1: Project name
```
Apague o que tem e digite:
delivery-expert-prod
```

### Campo 2: Compute size
```
Deixe como está:
micro (padrão, grátis)
```

### Campo 3: Database password
```
Apague o que tem e digite:
Judeansilva16@
```

### Campo 4: Region
```
Deixe como está:
Americas (já selecionado)
```

---

## PASSO 4️⃣ - Criar Projeto

Clique no botão verde/azul:
```
[ Create new project ]
ou
[ Criar novo projeto ]
```

---

## PASSO 5️⃣ - Aguardar (3-5 minutos)

Você verá uma tela carregando com:
```
🔄 Initializing your project...
```

**NÃO FECHE A PÁGINA!**

Quando terminar, ficará verde ✅

---

## PASSO 6️⃣ - Obter as 3 Credenciais

Quando o projeto estiver pronto, clique em:
```
Settings → API
```

Você verá 3 caixas de texto:

### Credencial 1: Project URL
```
Exemplo: https://xyzabc123.supabase.co
Clique no ícone de cópia (copy) ao lado
```

### Credencial 2: Anon public key
```
Começa com: eyJhbGc...
Clique no ícone de cópia (copy) ao lado
```

### Credencial 3: Service role key
```
Começa com: eyJhbGc...
Clique no ícone de cópia (copy) ao lado
```

---

## PASSO 7️⃣ - Salvar em Bloco de Notas

Abra Bloco de Notas e **cole as 3 credenciais**:

```
URL: https://xyzabc123.supabase.co
ANON KEY: eyJhbGc...
SERVICE KEY: eyJhbGc...
```

Salve este arquivo temporariamente.

---

## PASSO 8️⃣ - Preencher .env.local

Abra:
```
C:\Users\User\Desktop\Delivery Expert\.env.local
```

Com Bloco de Notas.

Você verá:
```env
NEXT_PUBLIC_SUPABASE_URL=placeholder
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder
SUPABASE_SERVICE_ROLE_KEY=placeholder
```

**Substitua** "placeholder" pelas 3 credenciais:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzabc123.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

Salve (Ctrl+S)

---

## PASSO 9️⃣ - Executar Deploy

Abra Terminal (cmd):
```
Win+R → cmd → Enter
```

Cole:
```
cd "C:\Users\User\Desktop\Delivery Expert" && setup-master.bat
```

Pressione: Enter

Aguarde 10 minutos.

---

## ✅ PRONTO!

Você receberá uma URL tipo:
```
https://seu-site.netlify.app
```

Abra no navegador e teste! 🎉

---

**Tempo total: ~20 minutos (5 min Supabase + 10 min build + 5 min testes)**
