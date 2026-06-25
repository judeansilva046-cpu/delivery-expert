@echo off
REM 🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT (Batch for Windows)
REM Automatiza 100% o setup do projeto
REM
REM USO: setup-master.bat [OPTIONS]
REM
REM OPTIONS:
REM   --skip-deploy    Não faz deploy (apenas setup local)
REM   --local-only     Apenas setup local (sem Netlify)
REM
REM EXEMPLOS:
REM   setup-master.bat                    # Setup completo com deploy
REM   setup-master.bat --skip-deploy      # Setup sem deploy
REM   setup-master.bat --local-only       # Apenas setup local
REM

setlocal enabledelayedexpansion

:: Colors (using findstr for colored output)
:: Note: Batch doesn't support true ANSI colors, so we'll use basic formatting

set "SKIP_DEPLOY=0"
set "LOCAL_ONLY=0"

:: Parse arguments
for %%A in (%*) do (
    if "%%A"=="--skip-deploy" set "SKIP_DEPLOY=1"
    if "%%A"=="--local-only" set "LOCAL_ONLY=1"
)

title 🚀 DELIVERY EXPERT - MASTER SETUP

cls
echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║        🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT 🚀            ║
echo ║                                                               ║
echo ║  Automatiza 100%% o setup do projeto                          ║
echo ║  (Supabase + Build + Deploy)                                 ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.
pause

goto CHECK_NODE

:: ============================================================================
:: VERIFICAÇÕES INICIAIS
:: ============================================================================

:CHECK_NODE
cls
echo.
echo ▶ 🔍 VERIFICAÇÕES INICIAIS
echo.

echo   ► Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Node.js não está instalado
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION%

echo   ► Verificando npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: npm não está instalado
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm %NPM_VERSION%

echo   ► Verificando package.json...
if not exist "package.json" (
    echo ❌ ERRO: package.json não encontrado
    echo    Execute o script no diretório raiz do projeto
    pause
    exit /b 1
)
echo ✅ Projeto encontrado

echo   ► Verificando Supabase CLI...
where supabase >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Supabase CLI não encontrado. Instalando...
    call npm install -g supabase
    if errorlevel 1 (
        echo ❌ ERRO: Falha ao instalar Supabase CLI
        pause
        exit /b 1
    )
    echo ✅ Supabase CLI instalado
) else (
    echo ✅ Supabase CLI disponível
)

if %LOCAL_ONLY%==0 if %SKIP_DEPLOY%==0 (
    echo   ► Verificando Netlify CLI...
    where netlify >nul 2>&1
    if errorlevel 1 (
        echo ⚠️  Netlify CLI não encontrado. Instalando...
        call npm install -g netlify-cli
        if errorlevel 1 (
            echo ❌ ERRO: Falha ao instalar Netlify CLI
            pause
            exit /b 1
        )
        echo ✅ Netlify CLI instalado
    ) else (
        echo ✅ Netlify CLI disponível
    )
)

goto CHECK_ENV

:: ============================================================================
:: SUPABASE SETUP
:: ============================================================================

:CHECK_ENV
cls
echo.
echo ▶ 🗄️  SUPABASE SETUP
echo.

if exist ".env.local" (
    echo ✅ .env.local já existe
    echo.
    set /p ANSWER="  Deseja recriar? (s/n): "
    if not "!ANSWER!"=="s" (
        echo   ► Usando .env.local existente
        goto INSTALL_DEPS
    )
    del ".env.local"
)

echo   ► Iniciando Supabase localmente...
call supabase start >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Falha ao iniciar Supabase
    echo    Verifique se Docker está rodando
    pause
    exit /b 1
)
echo ✅ Supabase iniciado

echo   ► Aguardando Supabase ficar pronto...
setlocal enabledelayedexpansion
for /l %%i in (1,1,30) do (
    cls
    echo ▶ 🗄️  SUPABASE SETUP
    echo.
    echo   ► Iniciando Supabase localmente...
    echo ✅ Supabase iniciado
    echo   ► Aguardando Supabase ficar pronto...
    echo   Tentativa %%i/30...

    curl -s "http://localhost:54321/rest/v1/health" -o nul -w "%%{http_code}" >temp_response.txt
    set /p HTTP_CODE=<temp_response.txt
    del temp_response.txt

    if "!HTTP_CODE!"=="200" (
        echo ✅ Supabase está pronto
        goto CREATE_ENV
    )

    timeout /t 2 /nobreak >nul
)
endlocal

echo ❌ ERRO: Timeout esperando Supabase
call supabase stop >nul 2>&1
pause
exit /b 1

:CREATE_ENV
cls
echo.
echo ▶ 🗄️  SUPABASE SETUP
echo.
echo   ► Iniciando Supabase localmente...
echo ✅ Supabase iniciado
echo   ► Aguardando Supabase ficar pronto...
echo ✅ Supabase está pronto
echo   ► Criando arquivo .env.local...

(
    echo # Supabase
    echo NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
    echo NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzA0MDg0MTcsImV4cCI6MTkwMDIwMzYxN30.vNg6O6ZiBf7IkfPy7-6BPxM0a0rK_P0s7HzHZvP4FgE
    echo SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDQwODQxNywiZXhwIjoxOTAwMjAzNjE3fQ.ZzXhD_r1tWYiZfJN_nN3G0F-QLVV-f_i-fvYmJ9dLF8
    echo.
    echo # OpenAI
    echo OPENAI_API_KEY=
    echo.
    echo # Resend
    echo RESEND_API_KEY=
    echo.
    echo # App
    echo NEXT_PUBLIC_APP_URL=http://localhost:3000
    echo NODE_ENV=development
) > ".env.local"

echo ✅ .env.local criado com sucesso

echo   ► Aplicando migrations...
if exist "supabase\migrations\001_init_schema.sql" (
    call supabase db push --no-reset >nul 2>&1
    if errorlevel 1 (
        echo ⚠️  Erro ao aplicar migrations, continuando mesmo assim...
    ) else (
        echo ✅ Migrations aplicadas com sucesso
    )
) else (
    echo ⚠️  Arquivo de migration não encontrado
)

echo ✅ Supabase configurado com sucesso

goto INSTALL_DEPS

:: ============================================================================
:: NPM INSTALL
:: ============================================================================

:INSTALL_DEPS
cls
echo.
echo ▶ 📦 INSTALANDO DEPENDÊNCIAS
echo.
echo   ► Executando npm install...
echo.

call npm install
if errorlevel 1 (
    echo.
    echo ❌ ERRO: Falha ao instalar dependências
    pause
    exit /b 1
)

echo.
echo ✅ Dependências instaladas com sucesso

goto BUILD_PROJECT

:: ============================================================================
:: BUILD
:: ============================================================================

:BUILD_PROJECT
cls
echo.
echo ▶ 🔨 BUILD DO PROJETO
echo.
echo   ► Executando npm run build...
echo.

call npm run build
if errorlevel 1 (
    echo.
    echo ❌ ERRO: Falha ao fazer build
    pause
    exit /b 1
)

echo.
echo ✅ Build realizado com sucesso

if %LOCAL_ONLY%==1 goto FINAL_LOCAL
if %SKIP_DEPLOY%==1 goto FINAL_LOCAL

goto DEPLOY_NETLIFY

:: ============================================================================
:: DEPLOY NETLIFY
:: ============================================================================

:DEPLOY_NETLIFY
cls
echo.
echo ▶ 🚀 DEPLOY NETLIFY
echo.
echo   ► Verificando autenticação Netlify...

call netlify status >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Não autenticado no Netlify. Realizando autenticação...
    call netlify login --web
    if errorlevel 1 (
        echo ❌ ERRO: Falha na autenticação Netlify
        pause
        exit /b 1
    )
    echo ✅ Autenticação Netlify realizada
) else (
    echo ✅ Autenticação Netlify OK
)

echo   ► Fazendo deploy para Netlify...
echo.

call netlify deploy --prod --dir=.next
if errorlevel 1 (
    echo.
    echo ❌ ERRO: Falha ao fazer deploy
    pause
    exit /b 1
)

echo.
echo ✅ Deploy realizado com sucesso

goto FINAL_DEPLOY

:: ============================================================================
:: MENSAGENS FINAIS
:: ============================================================================

:FINAL_LOCAL
cls
echo.
echo ▶ ✅ SETUP COMPLETO (LOCAL)
echo.
echo 🎉 Projeto configurado com sucesso!
echo.
echo   Para desenvolver localmente:
echo     npm run dev
echo.
echo   Acesse: http://localhost:3000
echo.
goto SUMMARY

:FINAL_DEPLOY
cls
echo.
echo ▶ ✅ DEPLOY COMPLETO
echo.
echo 🎉 Aplicação deployada com sucesso!
echo.
echo   Variáveis de ambiente ainda precisam ser configuradas:
echo     - NEXT_PUBLIC_SUPABASE_URL
echo     - NEXT_PUBLIC_SUPABASE_ANON_KEY
echo     - SUPABASE_SERVICE_ROLE_KEY
echo     - OPENAI_API_KEY
echo     - RESEND_API_KEY
echo.

:SUMMARY
echo ▶ 📋 RESUMO
echo.
echo Versões:
for /f "tokens=*" %%i in ('node --version') do echo   Node.js: %%i
for /f "tokens=*" %%i in ('npm --version') do echo   npm: %%i

echo.
echo Arquivos criados:
if exist ".env.local" echo   ✅ .env.local
if exist "node_modules" echo   ✅ node_modules
if exist ".next" echo   ✅ .next (build^)

echo.
echo Próximos passos:
echo   1. Configurar variáveis de ambiente em .env.local
echo   2. Executar: npm run dev
echo   3. Acessar: http://localhost:3000
echo.
echo ✅ Setup completo!
echo.

pause
endlocal
