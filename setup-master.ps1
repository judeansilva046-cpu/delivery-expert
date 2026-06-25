# 🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT (PowerShell)
# Automatiza 100% o setup do projeto (Supabase + Build + Deploy)
#
# USO: .\setup-master.ps1 [OPTIONS]
#
# OPTIONS:
#   -SkipDeploy    Não faz deploy (apenas setup local)
#   -LocalOnly     Apenas setup local (sem Netlify)
#
# EXEMPLOS:
#   .\setup-master.ps1                    # Setup completo com deploy
#   .\setup-master.ps1 -SkipDeploy        # Setup sem deploy
#   .\setup-master.ps1 -LocalOnly         # Apenas setup local
#

param(
    [switch]$SkipDeploy = $false,
    [switch]$LocalOnly = $false
)

# ============================================================================
# CONFIGURAÇÕES
# ============================================================================

$ErrorActionPreference = "Stop"

# Cores
$Colors = @{
    Reset  = "`e[0m"
    Bold   = "`e[1m"
    Red    = "`e[31m"
    Green  = "`e[32m"
    Yellow = "`e[33m"
    Blue   = "`e[34m"
}

$Config = @{
    ProjectRoot          = Get-Location
    EnvFile              = ".env.local"
    SupabaseUrl          = "http://localhost:54321"
    SupabaseAnonKey      = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzA0MDg0MTcsImV4cCI6MTkwMDIwMzYxN30.vNg6O6ZiBf7IkfPy7-6BPxM0a0rK_P0s7HzHZvP4FgE"
    SupabaseServiceKey   = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDQwODQxNywiZXhwIjoxOTAwMjAzNjE3fQ.ZzXhD_r1tWYiZfJN_nN3G0F-QLVV-f_i-fvYmJ9dLF8"
}

# ============================================================================
# FUNÇÕES
# ============================================================================

function Write-Header {
    param([string]$Title)
    Write-Host "`n$($Colors.Blue)$($Colors.Bold)▶ $Title$($Colors.Reset)`n"
}

function Write-Success {
    param([string]$Message)
    Write-Host "$($Colors.Green)✅ $Message$($Colors.Reset)"
}

function Write-Error {
    param([string]$Message)
    Write-Host "$($Colors.Red)❌ ERRO: $Message$($Colors.Reset)"
}

function Write-Warning {
    param([string]$Message)
    Write-Host "$($Colors.Yellow)⚠️  $Message$($Colors.Reset)"
}

function Write-Step {
    param([string]$Message)
    Write-Host "$($Colors.Bold)  ► $Message$($Colors.Reset)"
}

function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

function Invoke-Command {
    param(
        [string]$Command,
        [bool]$Silent = $true,
        [string]$WorkingDirectory = $null
    )

    try {
        if ($WorkingDirectory) {
            Push-Location $WorkingDirectory
        }

        if ($Silent) {
            $output = Invoke-Expression $Command 2>&1 | Out-String
        }
        else {
            Invoke-Expression $Command
            $output = ""
        }

        if ($WorkingDirectory) {
            Pop-Location
        }

        return $output
    }
    catch {
        throw $_
    }
}

function Test-Path-Exists {
    param([string]$Path)
    return Test-Path $Path
}

function New-EnvFile {
    param(
        [string]$Url,
        [string]$AnonKey,
        [string]$ServiceKey
    )

    $EnvContent = @"
# Supabase
NEXT_PUBLIC_SUPABASE_URL=$Url
NEXT_PUBLIC_SUPABASE_ANON_KEY=$AnonKey
SUPABASE_SERVICE_ROLE_KEY=$ServiceKey

# OpenAI
OPENAI_API_KEY=

# Resend
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
"@

    Set-Content -Path ".env.local" -Value $EnvContent -Encoding UTF8
    Write-Success ".env.local criado com sucesso"
}

function Wait-ForSupabase {
    param([int]$MaxAttempts = 30)

    Write-Step "Aguardando Supabase ficar pronto..."

    for ($attempt = 1; $attempt -le $MaxAttempts; $attempt++) {
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:54321/rest/v1/health" -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                Write-Success "Supabase está pronto"
                return $true
            }
        }
        catch {
            # Falha na requisição, tentar novamente
        }

        Write-Host -NoNewline "`r  Tentativa $attempt/$MaxAttempts..."
        Start-Sleep -Seconds 2
    }

    Write-Error "Timeout esperando Supabase"
    return $false
}

# ============================================================================
# VERIFICAÇÕES INICIAIS
# ============================================================================

function Test-InitialRequirements {
    Write-Header "🔍 VERIFICAÇÕES INICIAIS"

    # Verificar Node.js
    Write-Step "Verificando Node.js..."
    if (Test-Command node) {
        $nodeVersion = node --version
        Write-Success "Node.js $nodeVersion"
    }
    else {
        Write-Error "Node.js não está instalado"
        exit 1
    }

    # Verificar npm
    Write-Step "Verificando npm..."
    if (Test-Command npm) {
        $npmVersion = npm --version
        Write-Success "npm $npmVersion"
    }
    else {
        Write-Error "npm não está instalado"
        exit 1
    }

    # Verificar package.json
    if (-not (Test-Path-Exists "package.json")) {
        Write-Error "package.json não encontrado. Execute o script no diretório raiz do projeto"
        exit 1
    }
    Write-Success "Projeto encontrado"

    # Verificar Supabase CLI
    Write-Step "Verificando Supabase CLI..."
    if (-not (Test-Command supabase)) {
        Write-Warning "Supabase CLI não encontrado. Instalando..."
        npm install -g supabase
        Write-Success "Supabase CLI instalado"
    }
    else {
        Write-Success "Supabase CLI disponível"
    }

    # Verificar Netlify CLI (se necessário)
    if (-not $LocalOnly -and -not $SkipDeploy) {
        Write-Step "Verificando Netlify CLI..."
        if (-not (Test-Command netlify)) {
            Write-Warning "Netlify CLI não encontrado. Instalando..."
            npm install -g netlify-cli
            Write-Success "Netlify CLI instalado"
        }
        else {
            Write-Success "Netlify CLI disponível"
        }
    }
}

# ============================================================================
# SUPABASE SETUP
# ============================================================================

function Setup-Supabase {
    Write-Header "🗄️  SUPABASE SETUP"

    if (Test-Path-Exists ".env.local") {
        Write-Success ".env.local já existe"
        $response = Read-Host "  Deseja recriar? (s/n)"
        if ($response -ne "s") {
            Write-Step "Usando .env.local existente"
            return
        }
        Remove-Item ".env.local" -Force
    }

    # Iniciar Supabase
    Write-Step "Iniciando Supabase localmente..."
    try {
        Invoke-Expression "supabase start" -ErrorAction Stop | Out-Null
        Write-Success "Supabase iniciado"
    }
    catch {
        Write-Error "Falha ao iniciar Supabase"
        exit 1
    }

    # Aguardar Supabase
    if (-not (Wait-ForSupabase)) {
        Invoke-Expression "supabase stop" 2>&1 | Out-Null
        exit 1
    }

    # Criar .env.local
    Write-Step "Criando arquivo .env.local..."
    New-EnvFile -Url $Config.SupabaseUrl -AnonKey $Config.SupabaseAnonKey -ServiceKey $Config.SupabaseServiceKey

    # Aplicar migrations
    Write-Step "Aplicando migrations..."
    if (Test-Path-Exists "supabase/migrations/001_init_schema.sql") {
        try {
            Invoke-Expression "supabase db push --no-reset" -ErrorAction SilentlyContinue | Out-Null
            Write-Success "Migrations aplicadas com sucesso"
        }
        catch {
            Write-Warning "Erro ao aplicar migrations, continuando mesmo assim..."
        }
    }
    else {
        Write-Warning "Arquivo de migration não encontrado"
    }

    Write-Success "Supabase configurado com sucesso"
}

# ============================================================================
# DEPENDÊNCIAS
# ============================================================================

function Install-Dependencies {
    Write-Header "📦 INSTALANDO DEPENDÊNCIAS"

    Write-Step "Executando npm install..."
    try {
        npm install
        Write-Success "Dependências instaladas com sucesso"
    }
    catch {
        Write-Error "Falha ao instalar dependências"
        exit 1
    }
}

# ============================================================================
# BUILD
# ============================================================================

function Build-Project {
    Write-Header "🔨 BUILD DO PROJETO"

    Write-Step "Executando npm run build..."
    try {
        npm run build
        Write-Success "Build realizado com sucesso"
    }
    catch {
        Write-Error "Falha ao fazer build"
        exit 1
    }
}

# ============================================================================
# DEPLOY
# ============================================================================

function Deploy-Netlify {
    Write-Header "🚀 DEPLOY NETLIFY"

    Write-Step "Verificando autenticação Netlify..."
    $authCheck = Invoke-Expression "netlify status 2>&1"

    if ($authCheck -match "error|not logged in") {
        Write-Warning "Não autenticado no Netlify. Realizando autenticação..."
        try {
            netlify login --web
            Write-Success "Autenticação Netlify realizada"
        }
        catch {
            Write-Error "Falha na autenticação Netlify"
            exit 1
        }
    }
    else {
        Write-Success "Autenticação Netlify OK"
    }

    Write-Step "Fazendo deploy para Netlify..."
    try {
        netlify deploy --prod --dir=.next
        Write-Success "Deploy realizado com sucesso"

        # Obter URL
        $status = netlify status 2>&1 | Out-String
        if ($status -match "url:\s*(https?://[^\s]+)") {
            $deployUrl = $matches[1]
        }
        else {
            $deployUrl = "https://seu-site.netlify.app"
        }

        Print-FinalMessage "deploy" $deployUrl
    }
    catch {
        Write-Error "Falha ao fazer deploy"
        exit 1
    }
}

# ============================================================================
# MENSAGENS FINAIS
# ============================================================================

function Print-FinalMessage {
    param(
        [string]$Type,
        [string]$Url = ""
    )

    if ($Type -eq "local") {
        Write-Header "✅ SETUP COMPLETO (LOCAL)"
        Write-Host "$($Colors.Green)$($Colors.Bold)"
        Write-Host "🎉 Projeto configurado com sucesso!"
        Write-Host ""
        Write-Host "  Para desenvolver localmente:"
        Write-Host "    npm run dev"
        Write-Host ""
        Write-Host "  Acesse: http://localhost:3000"
        Write-Host "$($Colors.Reset)"
    }
    elseif ($Type -eq "deploy") {
        Write-Header "✅ DEPLOY COMPLETO"
        Write-Host "$($Colors.Green)$($Colors.Bold)"
        Write-Host "🎉 Aplicação deployada com sucesso!"
        Write-Host ""
        Write-Host "  URL: $Url"
        Write-Host ""
        Write-Host "  Variáveis de ambiente ainda precisam ser configuradas:"
        Write-Host "    - NEXT_PUBLIC_SUPABASE_URL"
        Write-Host "    - NEXT_PUBLIC_SUPABASE_ANON_KEY"
        Write-Host "    - SUPABASE_SERVICE_ROLE_KEY"
        Write-Host "    - OPENAI_API_KEY"
        Write-Host "    - RESEND_API_KEY"
        Write-Host "$($Colors.Reset)"
    }
}

function Print-Summary {
    Write-Header "📋 RESUMO"

    Write-Host "$($Colors.Bold)Versões:$($Colors.Reset)"
    try {
        $nodeVersion = node --version
        Write-Host "  Node.js: $nodeVersion"
    }
    catch {
        Write-Host "  Node.js: N/A"
    }

    try {
        $npmVersion = npm --version
        Write-Host "  npm: $npmVersion"
    }
    catch {
        Write-Host "  npm: N/A"
    }

    try {
        $sbVersion = supabase --version 2>&1
        Write-Host "  Supabase: $sbVersion"
    }
    catch {
        Write-Host "  Supabase: N/A"
    }

    Write-Host ""
    Write-Host "$($Colors.Bold)Arquivos criados:$($Colors.Reset)"
    if (Test-Path-Exists ".env.local") { Write-Host "  ✅ .env.local" }
    if (Test-Path-Exists "node_modules") { Write-Host "  ✅ node_modules" }
    if (Test-Path-Exists ".next") { Write-Host "  ✅ .next (build)" }

    Write-Host ""
    Write-Host "$($Colors.Bold)Próximos passos:$($Colors.Reset)"
    Write-Host "  1. Configurar variáveis de ambiente em .env.local"
    Write-Host "  2. Executar: npm run dev"
    Write-Host "  3. Acessar: http://localhost:3000"

    Write-Host "`n$($Colors.Green)$($Colors.Bold)✅ Setup completo!$($Colors.Reset)`n"
}

# ============================================================================
# MAIN
# ============================================================================

try {
    Clear-Host
    Write-Host @"
╔═══════════════════════════════════════════════════════════════╗
║        🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT 🚀            ║
║                                                               ║
║  Automatiza 100% o setup do projeto                          ║
║  (Supabase + Build + Deploy)                                 ║
╚═══════════════════════════════════════════════════════════════╝

"@

    # Executar etapas
    Test-InitialRequirements
    Setup-Supabase
    Install-Dependencies
    Build-Project

    # Deploy ou finalizar
    if ($LocalOnly -or $SkipDeploy) {
        Print-FinalMessage "local"
    }
    else {
        Deploy-Netlify
    }

    Print-Summary
}
catch {
    Write-Error "Erro durante o setup: $_"
    exit 1
}
