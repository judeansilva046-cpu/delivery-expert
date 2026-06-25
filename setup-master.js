#!/usr/bin/env node

/**
 * 🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT (Node.js)
 * Automatiza 100% o setup do projeto (Supabase + Build + Deploy)
 *
 * USO: node setup-master.js [OPTIONS]
 *
 * OPTIONS:
 *   --skip-deploy    Não faz deploy (apenas setup local)
 *   --local-only     Apenas setup local (sem Netlify)
 *   --help           Mostra ajuda
 *
 * EXEMPLOS:
 *   node setup-master.js                    # Setup completo com deploy
 *   node setup-master.js --skip-deploy      # Setup sem deploy
 *   node setup-master.js --local-only       # Apenas setup local
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const readline = require('readline');

// ============================================================================
// CONFIGURAÇÕES E CORES
// ============================================================================

const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

const config = {
  skipDeploy: false,
  localOnly: false,
  projectRoot: process.cwd(),
  envFile: '.env.local',
  supabaseUrl: 'http://localhost:54321',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzA0MDg0MTcsImV4cCI6MTkwMDIwMzYxN30.vNg6O6ZiBf7IkfPy7-6BPxM0a0rK_P0s7HzHZvP4FgE',
  supabaseServiceKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDQwODQxNywiZXhwIjoxOTAwMjAzNjE3fQ.ZzXhD_r1tWYiZfJN_nN3G0F-QLVV-f_i-fvYmJ9dLF8',
};

// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

function log(message, color = COLORS.reset) {
  console.log(`${color}${message}${COLORS.reset}`);
}

function header(title) {
  console.log(`\n${COLORS.blue}${COLORS.bold}▶ ${title}${COLORS.reset}\n`);
}

function success(message) {
  log(`✅ ${message}`, COLORS.green);
}

function error(message) {
  log(`❌ ERRO: ${message}`, COLORS.red);
}

function warning(message) {
  log(`⚠️  ${message}`, COLORS.yellow);
}

function step(message) {
  log(`  ► ${message}`, COLORS.bold);
}

function exec(command, options = {}) {
  const { silent = true, cwd = config.projectRoot } = options;
  try {
    const result = execSync(command, {
      cwd,
      stdio: silent ? 'pipe' : 'inherit',
      encoding: 'utf-8',
    });
    return result.trim();
  } catch (err) {
    throw err;
  }
}

function commandExists(command) {
  try {
    if (process.platform === 'win32') {
      execSync(`where ${command}`, { stdio: 'pipe' });
    } else {
      execSync(`command -v ${command}`, { stdio: 'pipe', shell: '/bin/bash' });
    }
    return true;
  } catch {
    return false;
  }
}

function fileExists(filepath) {
  return fs.existsSync(filepath);
}

function readFile(filepath) {
  return fs.readFileSync(filepath, 'utf-8');
}

function writeFile(filepath, content) {
  fs.writeFileSync(filepath, content, 'utf-8');
}

function createEnvFile(url, anonKey, serviceKey) {
  const envContent = `# Supabase
NEXT_PUBLIC_SUPABASE_URL=${url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}
SUPABASE_SERVICE_ROLE_KEY=${serviceKey}

# OpenAI
OPENAI_API_KEY=

# Resend
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
`;

  writeFile(path.join(config.projectRoot, '.env.local'), envContent);
  success('.env.local criado com sucesso');
}

function askQuestion(query) {
  return new Promise(resolve => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    rl.question(query, answer => {
      rl.close();
      resolve(answer);
    });
  });
}

async function waitForSupabase(maxAttempts = 30) {
  step('Aguardando Supabase ficar pronto...');

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = exec(
        `curl -s "http://localhost:54321/rest/v1/health" -o /dev/null -w "%{http_code}"`,
        { silent: true }
      );

      if (result === '200') {
        success('Supabase está pronto');
        return true;
      }
    } catch {
      // Falha na requisição, tentar novamente
    }

    process.stdout.write(`  Tentativa ${attempt}/${maxAttempts}...\r`);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  error('Timeout esperando Supabase');
  return false;
}

function parseArguments() {
  const args = process.argv.slice(2);

  for (const arg of args) {
    switch (arg) {
      case '--skip-deploy':
        config.skipDeploy = true;
        break;
      case '--local-only':
        config.localOnly = true;
        break;
      case '--help':
        showHelp();
        process.exit(0);
        break;
      default:
        error(`Argumento desconhecido: ${arg}`);
        process.exit(1);
    }
  }
}

function showHelp() {
  console.log(`
🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT

USO: node setup-master.js [OPTIONS]

OPTIONS:
  --skip-deploy    Não faz deploy (apenas setup local)
  --local-only     Apenas setup local (sem Netlify)
  --help           Mostra esta ajuda

EXEMPLOS:
  node setup-master.js                    # Setup completo com deploy
  node setup-master.js --skip-deploy      # Setup sem deploy
  node setup-master.js --local-only       # Apenas setup local
`);
}

// ============================================================================
// VERIFICAÇÕES INICIAIS
// ============================================================================

async function checkInitialRequirements() {
  header('🔍 VERIFICAÇÕES INICIAIS');

  // Verificar Node.js
  step('Verificando Node.js...');
  try {
    const nodeVersion = exec('node --version', { silent: true });
    success(`Node.js ${nodeVersion}`);
  } catch {
    error('Node.js não está instalado');
    process.exit(1);
  }

  // Verificar npm
  step('Verificando npm...');
  if (!commandExists('npm')) {
    error('npm não está instalado');
    process.exit(1);
  }
  try {
    const npmVersion = exec('npm --version', { silent: true });
    success(`npm ${npmVersion}`);
  } catch {
    error('npm não está acessível');
    process.exit(1);
  }

  // Verificar se estamos no diretório correto
  if (!fileExists('package.json')) {
    error('package.json não encontrado. Execute o script no diretório raiz do projeto');
    process.exit(1);
  }
  success('Projeto encontrado');

  // Verificar Supabase CLI
  step('Verificando Supabase CLI...');
  if (!commandExists('supabase')) {
    warning('Supabase CLI não encontrado. Instalando...');
    try {
      exec('npm install -g supabase', { silent: false });
      success('Supabase CLI instalado');
    } catch {
      error('Falha ao instalar Supabase CLI');
      process.exit(1);
    }
  } else {
    success('Supabase CLI disponível');
  }

  // Verificar Netlify CLI (se necessário)
  if (!config.localOnly && !config.skipDeploy) {
    step('Verificando Netlify CLI...');
    if (!commandExists('netlify')) {
      warning('Netlify CLI não encontrado. Instalando...');
      try {
        exec('npm install -g netlify-cli', { silent: false });
        success('Netlify CLI instalado');
      } catch {
        error('Falha ao instalar Netlify CLI');
        process.exit(1);
      }
    } else {
      success('Netlify CLI disponível');
    }
  }
}

// ============================================================================
// SUPABASE SETUP
// ============================================================================

async function setupSupabase() {
  header('🗄️  SUPABASE SETUP');

  const envPath = path.join(config.projectRoot, '.env.local');

  if (fileExists(envPath)) {
    success('.env.local já existe');
    const answer = await askQuestion('  Deseja recriar? (s/n): ');
    if (answer.toLowerCase() !== 's') {
      step('Usando .env.local existente');
      return;
    }
    fs.unlinkSync(envPath);
  }

  // Iniciar Supabase localmente
  step('Iniciando Supabase localmente...');

  try {
    exec('supabase start', { silent: true });
    success('Supabase iniciado');
  } catch (err) {
    error('Falha ao iniciar Supabase');
    console.error(err.message);
    process.exit(1);
  }

  // Aguardar Supabase ficar pronto
  if (!(await waitForSupabase())) {
    try {
      exec('supabase stop', { silent: true });
    } catch {
      // Ignora erro ao parar
    }
    process.exit(1);
  }

  // Criar arquivo .env.local
  step('Criando arquivo .env.local...');
  createEnvFile(config.supabaseUrl, config.supabaseAnonKey, config.supabaseServiceKey);

  // Aplicar migrations
  step('Aplicando migrations...');

  const migrationPath = path.join(config.projectRoot, 'supabase/migrations/001_init_schema.sql');

  if (fileExists(migrationPath)) {
    try {
      exec('supabase db push --no-reset', { silent: true });
      success('Migrations aplicadas com sucesso');
    } catch (err) {
      warning('Erro ao aplicar migrations, continuando mesmo assim...');
      console.error(err.message);
    }
  } else {
    warning('Arquivo de migration não encontrado');
  }

  success('Supabase configurado com sucesso');
}

// ============================================================================
// NPM INSTALL
// ============================================================================

async function installDependencies() {
  header('📦 INSTALANDO DEPENDÊNCIAS');

  step('Executando npm install...');

  try {
    exec('npm install', { silent: false });
    success('Dependências instaladas com sucesso');
  } catch (err) {
    error('Falha ao instalar dependências');
    console.error(err.message);
    process.exit(1);
  }
}

// ============================================================================
// BUILD
// ============================================================================

async function buildProject() {
  header('🔨 BUILD DO PROJETO');

  step('Executando npm run build...');

  try {
    exec('npm run build', { silent: false });
    success('Build realizado com sucesso');
  } catch (err) {
    error('Falha ao fazer build');
    console.error(err.message);
    process.exit(1);
  }
}

// ============================================================================
// DEPLOY NETLIFY
// ============================================================================

async function deployToNetlify() {
  header('🚀 DEPLOY NETLIFY');

  step('Verificando autenticação Netlify...');

  try {
    exec('netlify status', { silent: true });
    success('Autenticação Netlify OK');
  } catch {
    warning('Não autenticado no Netlify. Realizando autenticação...');

    try {
      // Usar spawn para netlify login --web (requer interação)
      await new Promise((resolve, reject) => {
        const child = spawn('netlify', ['login', '--web'], {
          cwd: config.projectRoot,
          stdio: 'inherit',
        });

        child.on('close', code => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error('Falha na autenticação'));
          }
        });

        child.on('error', reject);
      });

      success('Autenticação Netlify realizada');
    } catch (err) {
      error('Falha na autenticação Netlify');
      process.exit(1);
    }
  }

  step('Fazendo deploy para Netlify...');

  try {
    exec('netlify deploy --prod --dir=.next', { silent: false });
    success('Deploy realizado com sucesso');

    // Obter URL do site
    try {
      const statusOutput = exec('netlify status', { silent: true });
      const urlMatch = statusOutput.match(/url:\s*(https?:\/\/[^\s]+)/);
      const deployUrl = urlMatch ? urlMatch[1] : 'https://seu-site.netlify.app';

      printFinalMessage('deploy', deployUrl);
    } catch {
      printFinalMessage('deploy', 'https://seu-site.netlify.app');
    }
  } catch (err) {
    error('Falha ao fazer deploy');
    console.error(err.message);
    process.exit(1);
  }
}

// ============================================================================
// MENSAGENS FINAIS
// ============================================================================

function printFinalMessage(type, url = '') {
  if (type === 'local') {
    header('✅ SETUP COMPLETO (LOCAL)');
    console.log(`${COLORS.green}${COLORS.bold}`);
    console.log('🎉 Projeto configurado com sucesso!');
    console.log('');
    console.log('  Para desenvolver localmente:');
    console.log('    npm run dev');
    console.log('');
    console.log('  Acesse: http://localhost:3000');
    console.log(`${COLORS.reset}`);
  } else if (type === 'deploy') {
    header('✅ DEPLOY COMPLETO');
    console.log(`${COLORS.green}${COLORS.bold}`);
    console.log('🎉 Aplicação deployada com sucesso!');
    console.log('');
    console.log(`  URL: ${url}`);
    console.log('');
    console.log('  Variáveis de ambiente ainda precisam ser configuradas:');
    console.log('    - NEXT_PUBLIC_SUPABASE_URL');
    console.log('    - NEXT_PUBLIC_SUPABASE_ANON_KEY');
    console.log('    - SUPABASE_SERVICE_ROLE_KEY');
    console.log('    - OPENAI_API_KEY');
    console.log('    - RESEND_API_KEY');
    console.log(`${COLORS.reset}`);
  }
}

function printSummary() {
  header('📋 RESUMO');

  console.log(`${COLORS.bold}Versões:${COLORS.reset}`);
  try {
    const nodeVersion = exec('node --version', { silent: true });
    console.log(`  Node.js: ${nodeVersion}`);
  } catch {
    console.log('  Node.js: N/A');
  }

  try {
    const npmVersion = exec('npm --version', { silent: true });
    console.log(`  npm: ${npmVersion}`);
  } catch {
    console.log('  npm: N/A');
  }

  try {
    const supabaseVersion = exec('supabase --version', { silent: true });
    console.log(`  Supabase: ${supabaseVersion}`);
  } catch {
    console.log('  Supabase: N/A');
  }

  console.log('');
  console.log(`${COLORS.bold}Arquivos criados:${COLORS.reset}`);
  if (fileExists('.env.local')) console.log('  ✅ .env.local');
  if (fileExists('node_modules')) console.log('  ✅ node_modules');
  if (fileExists('.next')) console.log('  ✅ .next (build)');

  console.log('');
  console.log(`${COLORS.bold}Próximos passos:${COLORS.reset}`);
  console.log('  1. Configurar variáveis de ambiente em .env.local');
  console.log('  2. Executar: npm run dev');
  console.log('  3. Acessar: http://localhost:3000');

  console.log(`\n${COLORS.green}${COLORS.bold}✅ Setup completo!${COLORS.reset}\n`);
}

// ============================================================================
// FUNÇÃO PRINCIPAL
// ============================================================================

async function main() {
  console.clear();

  log(`
╔═══════════════════════════════════════════════════════════════╗
║        🚀 DELIVERY EXPERT - MASTER SETUP SCRIPT 🚀            ║
║                                                               ║
║  Automatiza 100% o setup do projeto                          ║
║  (Supabase + Build + Deploy)                                 ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  parseArguments();

  try {
    // Verificações iniciais
    await checkInitialRequirements();

    // Setup Supabase
    await setupSupabase();

    // Instalar dependências
    await installDependencies();

    // Build
    await buildProject();

    // Deploy ou finalizar
    if (config.localOnly || config.skipDeploy) {
      printFinalMessage('local');
    } else {
      await deployToNetlify();
    }

    printSummary();
  } catch (err) {
    error(`Erro durante o setup: ${err.message}`);
    process.exit(1);
  }
}

// Executar
main().catch(err => {
  error(`Erro fatal: ${err.message}`);
  process.exit(1);
});
