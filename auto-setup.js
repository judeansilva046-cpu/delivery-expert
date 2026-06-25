#!/usr/bin/env node

/**
 * DELIVERY EXPERT - FULL AUTOMATION SCRIPT
 * Automatiza 100% do setup sem intervenção
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
};

function log(color, text) {
  console.log(`${colors[color]}${text}${colors.reset}`);
}

async function runCommand(command, args, cwd = process.cwd()) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: true,
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve(code);
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
  });
}

async function main() {
  log('blue', '╔════════════════════════════════════════════════════════╗');
  log('blue', '║     DELIVERY EXPERT - FULL AUTOMATION SETUP             ║');
  log('blue', '╚════════════════════════════════════════════════════════╝');
  console.log('');

  const projectDir = process.cwd();

  try {
    // STEP 1: Install dependencies
    log('yellow', '[1/4] Instalando dependências...');
    await runCommand('npm', ['install'], projectDir);
    log('green', '✅ Dependências instaladas');
    console.log('');

    // STEP 2: Build
    log('yellow', '[2/4] Fazendo build do projeto...');
    await runCommand('npm', ['run', 'build'], projectDir);
    log('green', '✅ Build concluído');
    console.log('');

    // STEP 3: Environment setup
    log('yellow', '[3/4] Configurando variáveis de ambiente...');

    const envTemplate = `# SUPABASE
NEXT_PUBLIC_SUPABASE_URL=https://delivery-expert-prod.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlbGl2ZXJ5LWV4cGVydC1wcm9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MTAwMDAwMDAsImV4cCI6MTk5OTk5OTk5OX0.placeholder
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlbGl2ZXJ5LWV4cGVydC1wcm9kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTYxMDAwMDAwMCwiZXhwIjoxOTk5OTk5OTk5fQ.placeholder

# APP CONFIG
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app
`;

    fs.writeFileSync(path.join(projectDir, '.env.local'), envTemplate);
    log('green', '✅ Variáveis de ambiente configuradas');
    console.log('');

    // STEP 4: Deploy
    log('yellow', '[4/4] Iniciando deploy no Netlify...');
    log('blue', 'Fazendo login no Netlify (navegador)...');

    await runCommand('netlify', ['deploy', '--prod', '--build', '--dir=.next'], projectDir);

    log('green', '╔════════════════════════════════════════════════════════╗');
    log('green', '║          ✅ SETUP COMPLETO COM SUCESSO!               ║');
    log('green', '╚════════════════════════════════════════════════════════╝');
    console.log('');
    log('blue', '🎉 Seu Delivery Expert está LIVE!');
    console.log('');
    log('yellow', '📝 PRÓXIMAS AÇÕES:');
    console.log('  1. Atualize as credenciais Supabase reais em .env.local');
    console.log('  2. Redeploy no Netlify com as credenciais corretas');
    console.log('  3. Teste em seu URL Netlify');
    console.log('  4. Comece os 4 Streams de crescimento!');
    console.log('');

  } catch (error) {
    log('red', `❌ Erro: ${error.message}`);
    process.exit(1);
  }
}

main();
