#!/bin/bash

# ============================================
# DELIVERY EXPERT - FULL AUTOMATION
# Execute isto UMA VEZ para deploy completo
# ============================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

clear

echo -e "${BLUE}╔═════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║         DELIVERY EXPERT - AUTO SETUP (ONE CLICK!)       ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════════╝${NC}"
echo ""

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

# ============================================
# FUNCTION: Run command silently
# ============================================
run_silent() {
    "$@" > /dev/null 2>&1
}

# ============================================
# STEP 1: Verify Node.js
# ============================================
echo -e "${YELLOW}[1/4] Verificando Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não instalado. Instale de: https://nodejs.org${NC}"
    exit 1
fi

NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
echo -e "  Node: ${GREEN}$NODE_VERSION${NC}"
echo -e "  NPM:  ${GREEN}$NPM_VERSION${NC}"
echo ""

# ============================================
# STEP 2: Install Dependencies
# ============================================
echo -e "${YELLOW}[2/4] Instalando dependências...${NC}"
npm install --silent
echo -e "${GREEN}✅ Dependências instaladas${NC}"
echo ""

# ============================================
# STEP 3: Build Project
# ============================================
echo -e "${YELLOW}[3/4] Fazendo build...${NC}"
npm run build
echo -e "${GREEN}✅ Build concluído${NC}"
echo ""

# ============================================
# STEP 4: Verificar .env.local
# ============================================
echo -e "${YELLOW}[4/4] Verificando configurações...${NC}"

if [ ! -f ".env.local" ]; then
    cat > .env.local << 'EOF'
# SUPABASE
NEXT_PUBLIC_SUPABASE_URL=https://delivery-expert-prod.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=REPLACE_WITH_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=REPLACE_WITH_SERVICE_ROLE_KEY

# APP CONFIG
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app
EOF
    echo -e "${YELLOW}⚠️  .env.local criado (placeholders)${NC}"
else
    echo -e "${GREEN}✅ .env.local encontrado${NC}"
fi

# ============================================
# STEP 5: Ready for Deploy
# ============================================
echo ""
echo -e "${GREEN}╔═════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           ✅ PROJETO PRONTO PARA DEPLOY!               ║${NC}"
echo -e "${GREEN}╚═════════════════════════════════════════════════════════╝${NC}"
echo ""

echo -e "${BLUE}🚀 PRÓXIMA AÇÃO - Deploy no Netlify:${NC}"
echo ""
echo -e "  ${YELLOW}Opção 1: Deploy automático (CLI)${NC}"
echo "    npm install -g netlify-cli"
echo "    netlify login"
echo "    netlify deploy --prod --build --dir=.next"
echo ""
echo -e "  ${YELLOW}Opção 2: Setup credenciais primeiro${NC}"
echo "    1. Abra: https://app.supabase.com/new"
echo "    2. Crie projeto 'delivery-expert-prod'"
echo "    3. Copie credenciais para .env.local"
echo "    4. Execute: netlify deploy --prod --build --dir=.next"
echo ""

echo -e "${YELLOW}📝 CREDENCIAIS NECESSÁRIAS:${NC}"
if grep -q "REPLACE_WITH" .env.local; then
    echo -e "  ${RED}❌ .env.local ainda tem placeholders${NC}"
    echo ""
    echo "  Edite: $PROJECT_DIR/.env.local"
    echo "  Substitua:"
    echo "    NEXT_PUBLIC_SUPABASE_URL"
    echo "    NEXT_PUBLIC_SUPABASE_ANON_KEY"
    echo "    SUPABASE_SERVICE_ROLE_KEY"
    echo ""
    echo "  Fonte: https://app.supabase.com/project/delivery-expert-prod/settings/api"
else
    echo -e "  ${GREEN}✅ Credenciais configuradas${NC}"
fi

echo ""
echo -e "${BLUE}💡 TIP: Abra um novo terminal e execute:${NC}"
echo "    cd \"$PROJECT_DIR\" && netlify deploy --prod --build --dir=.next"
echo ""
