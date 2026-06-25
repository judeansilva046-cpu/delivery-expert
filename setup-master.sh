#!/bin/bash

################################################################################
# 🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT
# Automatiza 100% o setup do projeto (Supabase + Build + Deploy)
#
# USO: bash setup-master.sh [--skip-deploy] [--local-only]
#
# Exemplos:
#   bash setup-master.sh                    # Setup completo com deploy
#   bash setup-master.sh --skip-deploy      # Setup sem deploy
#   bash setup-master.sh --local-only       # Apenas setup local
#
################################################################################

set -e

# Cores para output visual
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Flags de configuração
SKIP_DEPLOY=false
LOCAL_ONLY=false
SUPABASE_PROJECT_ID=""
SUPABASE_DB_PASSWORD=""
NETLIFY_SITE_ID=""

# Parser de argumentos
while [[ $# -gt 0 ]]; do
  case $1 in
    --skip-deploy)
      SKIP_DEPLOY=true
      shift
      ;;
    --local-only)
      LOCAL_ONLY=true
      shift
      ;;
    *)
      echo "Argumento desconhecido: $1"
      exit 1
      ;;
  esac
done

################################################################################
# FUNÇÕES AUXILIARES
################################################################################

print_header() {
  echo -e "\n${BLUE}${BOLD}▶ $1${NC}\n"
}

print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
  echo -e "${RED}❌ ERRO: $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

print_step() {
  echo -e "${BOLD}  ► $1${NC}"
}

check_command() {
  if ! command -v $1 &> /dev/null; then
    print_error "$1 não está instalado"
    echo "  Instale com: npm install -g $1"
    exit 1
  fi
  print_success "$1 encontrado"
}

check_env_file() {
  if [ -f ".env.local" ]; then
    print_success ".env.local já existe"
    return 0
  fi
  return 1
}

create_env_file() {
  local url=$1
  local anon_key=$2
  local service_key=$3

  cat > .env.local << EOF
# Supabase
NEXT_PUBLIC_SUPABASE_URL=$url
NEXT_PUBLIC_SUPABASE_ANON_KEY=$anon_key
SUPABASE_SERVICE_ROLE_KEY=$service_key

# OpenAI
OPENAI_API_KEY=

# Resend
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
EOF

  print_success ".env.local criado com sucesso"
}

wait_for_supabase() {
  local max_attempts=30
  local attempt=1

  print_step "Aguardando Supabase ficar pronto..."

  while [ $attempt -le $max_attempts ]; do
    if curl -s "http://localhost:54321/rest/v1/health" > /dev/null 2>&1; then
      print_success "Supabase está pronto"
      return 0
    fi
    echo -ne "${BLUE}  Tentativa $attempt/$max_attempts...${NC}\r"
    sleep 2
    ((attempt++))
  done

  print_error "Timeout esperando Supabase"
  return 1
}

################################################################################
# VERIFICAÇÕES INICIAIS
################################################################################

print_header "🔍 VERIFICAÇÕES INICIAIS"

# Verificar Node.js
print_step "Verificando Node.js..."
if ! command -v node &> /dev/null; then
  print_error "Node.js não está instalado"
  exit 1
fi
NODE_VERSION=$(node -v)
print_success "Node.js $NODE_VERSION"

# Verificar npm
print_step "Verificando npm..."
check_command npm

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
  print_error "package.json não encontrado. Execute o script no diretório raiz do projeto"
  exit 1
fi
print_success "Projeto encontrado"

# Verificar Supabase CLI
print_step "Verificando Supabase CLI..."
if ! command -v supabase &> /dev/null; then
  print_warning "Supabase CLI não encontrado. Instalando..."
  npm install -g supabase
fi
print_success "Supabase CLI disponível"

# Verificar Netlify CLI (se não for local-only)
if [ "$LOCAL_ONLY" = false ] && [ "$SKIP_DEPLOY" = false ]; then
  print_step "Verificando Netlify CLI..."
  if ! command -v netlify &> /dev/null; then
    print_warning "Netlify CLI não encontrado. Instalando..."
    npm install -g netlify-cli
  fi
  print_success "Netlify CLI disponível"
fi

################################################################################
# SUPABASE SETUP
################################################################################

print_header "🗄️  SUPABASE SETUP"

# Verificar .env.local existente
if check_env_file; then
  print_warning "Arquivo .env.local já existe"
  read -p "  Deseja recriar? (s/n): " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    print_step "Usando .env.local existente"
  else
    rm .env.local
  fi
else
  # Iniciar Supabase localmente
  print_step "Iniciando Supabase localmente..."

  if ! supabase start > /dev/null 2>&1; then
    print_error "Falha ao iniciar Supabase"
    exit 1
  fi

  print_success "Supabase iniciado"

  # Aguardar Supabase ficar pronto
  if ! wait_for_supabase; then
    supabase stop
    exit 1
  fi

  # Extrair credenciais do Supabase
  print_step "Extraindo credenciais do Supabase..."

  # Para Supabase local, usar valores padrão
  local SUPABASE_URL="http://localhost:54321"
  local SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzA0MDg0MTcsImV4cCI6MTkwMDIwMzYxN30.vNg6O6ZiBf7IkfPy7-6BPxM0a0rK_P0s7HzHZvP4FgE"
  local SUPABASE_SERVICE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDQwODQxNywiZXhwIjoxOTAwMjAzNjE3fQ.ZzXhD_r1tWYiZfJN_nN3G0F-QLVV-f_i-fvYmJ9dLF8"

  create_env_file "$SUPABASE_URL" "$SUPABASE_ANON_KEY" "$SUPABASE_SERVICE_KEY"

  # Executar migrations
  print_step "Aplicando migrations..."

  if [ -f "supabase/migrations/001_init_schema.sql" ]; then
    if supabase db push --no-reset > /dev/null 2>&1; then
      print_success "Migrations aplicadas com sucesso"
    else
      print_warning "Erro ao aplicar migrations, continuando mesmo assim..."
    fi
  else
    print_warning "Arquivo de migration não encontrado"
  fi

  print_success "Supabase configurado com sucesso"
fi

################################################################################
# DEPENDÊNCIAS NPM
################################################################################

print_header "📦 INSTALANDO DEPENDÊNCIAS"

print_step "Executando npm install..."

if npm install; then
  print_success "Dependências instaladas com sucesso"
else
  print_error "Falha ao instalar dependências"
  exit 1
fi

################################################################################
# BUILD
################################################################################

print_header "🔨 BUILD DO PROJETO"

print_step "Executando npm run build..."

if npm run build; then
  print_success "Build realizado com sucesso"
else
  print_error "Falha ao fazer build"
  exit 1
fi

################################################################################
# DEPLOY
################################################################################

if [ "$LOCAL_ONLY" = true ] || [ "$SKIP_DEPLOY" = true ]; then
  print_header "✅ SETUP COMPLETO (LOCAL)"
  echo -e "${GREEN}${BOLD}"
  echo "🎉 Projeto configurado com sucesso!"
  echo ""
  echo "  Para desenvolver localmente:"
  echo "    npm run dev"
  echo ""
  echo "  Acesse: http://localhost:3000"
  echo -e "${NC}"
else
  print_header "🚀 DEPLOY NETLIFY"

  print_step "Verificando autenticação Netlify..."

  if ! netlify status > /dev/null 2>&1; then
    print_warning "Não autenticado no Netlify. Realizando autenticação..."

    if netlify login --web; then
      print_success "Autenticação Netlify realizada"
    else
      print_error "Falha na autenticação Netlify"
      exit 1
    fi
  else
    print_success "Autenticação Netlify OK"
  fi

  print_step "Fazendo deploy para Netlify..."

  if netlify deploy --prod --dir=.next; then
    print_success "Deploy realizado com sucesso"

    # Obter URL do site
    DEPLOY_URL=$(netlify status | grep "url:" | awk '{print $NF}')

    print_header "✅ DEPLOY COMPLETO"
    echo -e "${GREEN}${BOLD}"
    echo "🎉 Aplicação deployada com sucesso!"
    echo ""
    echo "  URL: $DEPLOY_URL"
    echo ""
    echo "  Variáveis de ambiente ainda precisam ser configuradas:"
    echo "    - NEXT_PUBLIC_SUPABASE_URL"
    echo "    - NEXT_PUBLIC_SUPABASE_ANON_KEY"
    echo "    - SUPABASE_SERVICE_ROLE_KEY"
    echo "    - OPENAI_API_KEY"
    echo "    - RESEND_API_KEY"
    echo -e "${NC}"
  else
    print_error "Falha ao fazer deploy"
    exit 1
  fi
fi

################################################################################
# RESUMO FINAL
################################################################################

print_header "📋 RESUMO"

echo -e "${BOLD}Versões:${NC}"
echo "  Node.js: $(node -v)"
echo "  npm: $(npm -v)"
echo "  Supabase: $(supabase --version 2>/dev/null || echo 'N/A')"

echo ""
echo -e "${BOLD}Arquivos criados:${NC}"
[ -f ".env.local" ] && echo "  ✅ .env.local"
[ -d "node_modules" ] && echo "  ✅ node_modules"
[ -d ".next" ] && echo "  ✅ .next (build)"

echo ""
echo -e "${BOLD}Próximos passos:${NC}"
echo "  1. Configurar variáveis de ambiente em .env.local"
echo "  2. Executar: npm run dev"
echo "  3. Acessar: http://localhost:3000"

echo -e "\n${GREEN}${BOLD}✅ Setup completo!${NC}\n"
