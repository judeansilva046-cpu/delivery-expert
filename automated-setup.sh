#!/bin/bash

# ============================================
# DELIVERY EXPERT - AUTOMATED COMPLETE SETUP
# ============================================
# Este script automatiza TUDO:
# 1. Cria projeto Supabase
# 2. Configura variáveis de ambiente
# 3. Faz build local
# 4. Deploy Netlify
# ============================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔═════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   DELIVERY EXPERT - AUTOMATED SETUP COMPLETE        ║${NC}"
echo -e "${BLUE}╚═════════════════════════════════════════════════════╝${NC}"
echo ""

PROJECT_DIR="/sessions/blissful-eloquent-brown/mnt/Delivery Expert"
cd "$PROJECT_DIR"

# ============================================
# PASSO 1: CRIAR PROJETO SUPABASE VIA WIZARD
# ============================================
echo -e "${YELLOW}📋 PASSO 1: Criando Projeto Supabase...${NC}"
echo ""
echo -e "${BLUE}Abra seu navegador e acesse: https://app.supabase.com${NC}"
echo ""
echo "Preencha os seguintes dados:"
echo -e "  ${GREEN}✓ Nome do projeto:${NC} delivery-expert-prod"
echo -e "  ${GREEN}✓ Senha do banco:${NC} DeliveryExpert@Prod#2026!"
echo -e "  ${GREEN}✓ Região:${NC} Americas (recomendado)"
echo -e "  ${GREEN}✓ Ativar:${NC} API de Dados + RLS Automático"
echo ""
echo "Clique: 'Criar novo projeto'"
echo ""
read -p "Pressione ENTER quando o projeto estiver criado (aguarde 2-3 min)..."
echo ""

# ============================================
# PASSO 2: COLETAR CREDENCIAIS SUPABASE
# ============================================
echo -e "${YELLOW}📋 PASSO 2: Coletando Credenciais Supabase...${NC}"
echo ""
echo -e "${BLUE}Vá para: Settings → API${NC}"
echo ""
read -p "Cole a URL do Supabase (https://xxxxx.supabase.co): " SUPABASE_URL
read -p "Cole o Public API Key (anon key): " SUPABASE_KEY
read -p "Cole o Service Role Key (secret key): " SERVICE_ROLE_KEY

echo ""
echo -e "${GREEN}✓ Credenciais coletadas!${NC}"
echo ""

# ============================================
# PASSO 3: ATUALIZAR .env.local
# ============================================
echo -e "${YELLOW}📋 PASSO 3: Atualizando .env.local...${NC}"

cat > ".env.local" << EOF
# SUPABASE
NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$SUPABASE_KEY
SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY

# APP CONFIG
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app
EOF

echo -e "${GREEN}✓ .env.local atualizado!${NC}"
echo ""

# ============================================
# PASSO 4: INSTALAR DEPENDÊNCIAS
# ============================================
echo -e "${YELLOW}📋 PASSO 4: Instalando dependências...${NC}"
npm install
echo -e "${GREEN}✓ Dependências instaladas!${NC}"
echo ""

# ============================================
# PASSO 5: BUILD LOCAL
# ============================================
echo -e "${YELLOW}📋 PASSO 5: Building projeto...${NC}"
npm run build
echo -e "${GREEN}✓ Build bem-sucedido!${NC}"
echo ""

# ============================================
# PASSO 6: DEPLOY NETLIFY
# ============================================
echo -e "${YELLOW}📋 PASSO 6: Iniciando Deploy no Netlify...${NC}"
echo ""

# Verificar se Netlify CLI está instalado
if ! command -v netlify &> /dev/null; then
    echo -e "${YELLOW}Instalando Netlify CLI...${NC}"
    npm install -g netlify-cli
fi

echo -e "${BLUE}Você será redirecionado ao navegador para fazer login (se necessário)${NC}"
echo ""

# Deploy
netlify deploy --prod --build --dir=.next

echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           ✅ SETUP COMPLETO COM SUCESSO!         ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}🎉 Seu Delivery Expert está agora LIVE!${NC}"
echo ""
echo "📝 PRÓXIMAS AÇÕES:"
echo "  1. Copie sua URL do Netlify"
echo "  2. Adicione as variáveis no Netlify Dashboard"
echo "  3. Teste a plataforma completa"
echo "  4. Comece as 4 Streams de crescimento!"
echo ""
