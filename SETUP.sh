#!/bin/bash

# ============================================
# DELIVERY EXPERT - MASTER SETUP
# ============================================
# Execute TUDO em um só comando!
# ============================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

clear

echo -e "${BLUE}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     DELIVERY EXPERT - SETUP COMPLETO AUTOMATIZADO      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════╝${NC}"
echo ""

# ============================================
# STEP 1: Verificar Node.js
# ============================================
echo -e "${YELLOW}[1/5] Verificando Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado. Instale de: https://nodejs.org${NC}"
    exit 1
fi
node --version
npm --version
echo -e "${GREEN}✅ Node.js OK${NC}"
echo ""

# ============================================
# STEP 2: Instalar dependências
# ============================================
echo -e "${YELLOW}[2/5] Instalando dependências...${NC}"
cd "$(dirname "$0")"
npm install
echo -e "${GREEN}✅ Dependências instaladas${NC}"
echo ""

# ============================================
# STEP 3: Build
# ============================================
echo -e "${YELLOW}[3/5] Fazendo build...${NC}"
npm run build
echo -e "${GREEN}✅ Build completo${NC}"
echo ""

# ============================================
# STEP 4: Coletar credenciais Supabase
# ============================================
echo -e "${YELLOW}[4/5] Configurando Supabase...${NC}"
echo ""
echo -e "${BLUE}📝 INSTRUÇÕES:${NC}"
echo "  1. Abra: https://app.supabase.com"
echo "  2. Clique: 'New Project'"
echo "  3. Preencha:"
echo "     Nome: delivery-expert-prod"
echo "     Senha: DeliveryExpert@Prod#2026!"
echo "     Região: Americas"
echo "  4. Clique: 'Create new project'"
echo "  5. ⏳ Aguarde 3 minutos"
echo "  6. Vá para: Settings → API"
echo "  7. Copie os 3 valores abaixo"
echo ""

read -p "Cole NEXT_PUBLIC_SUPABASE_URL: " SUPABASE_URL
read -p "Cole NEXT_PUBLIC_SUPABASE_ANON_KEY: " SUPABASE_KEY
read -p "Cole SUPABASE_SERVICE_ROLE_KEY: " SERVICE_ROLE_KEY

# Atualizar .env.local
cat > .env.local << EOF
# SUPABASE
NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_KEY
SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY

# APP CONFIG
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app
EOF

echo -e "${GREEN}✅ .env.local atualizado${NC}"
echo ""

# ============================================
# STEP 5: Deploy Netlify
# ============================================
echo -e "${YELLOW}[5/5] Fazendo deploy no Netlify...${NC}"
echo ""

# Instalar Netlify CLI se necessário
if ! command -v netlify &> /dev/null; then
    echo -e "${YELLOW}Instalando Netlify CLI...${NC}"
    npm install -g netlify-cli
fi

echo -e "${BLUE}Iniciando deploy...${NC}"
echo ""

# Deploy com Netlify CLI
netlify deploy --prod --build --dir=.next

echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║          ✅ SETUP COMPLETO COM SUCESSO!               ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}🎉 Seu Delivery Expert está LIVE!${NC}"
echo ""
echo -e "${YELLOW}📝 PRÓXIMOS PASSOS:${NC}"
echo "  1. Copie sua URL Netlify"
echo "  2. Vá para Netlify Dashboard → Site settings → Environment"
echo "  3. Adicione as 3 variáveis Supabase"
echo "  4. Clique 'Redeploy'"
echo "  5. Teste em: https://seu-site.netlify.app"
echo ""
