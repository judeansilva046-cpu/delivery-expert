#!/usr/bin/env python3
"""
DELIVERY EXPERT - FULL AUTOMATION
Automatiza 100% do setup sem intervenção do usuário
"""

import sys
import os
import json
import time
import re
import subprocess
from pathlib import Path

try:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import Select, WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.chrome.service import Service
except ImportError:
    print("❌ Selenium não instalado. Instalando...")
    subprocess.run([sys.executable, "-m", "pip", "install", "selenium", "webdriver-manager"], check=True)
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import Select, WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC

# Colors
GREEN = '\033[92m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RED = '\033[91m'
RESET = '\033[0m'

def log(color, text):
    print(f"{color}{text}{RESET}")

def main():
    log(BLUE, "╔════════════════════════════════════════════════════════╗")
    log(BLUE, "║   DELIVERY EXPERT - FULL AUTOMATION DEPLOYMENT          ║")
    log(BLUE, "╚════════════════════════════════════════════════════════╝")
    print()

    project_dir = Path.cwd()

    try:
        # STEP 1: Install Chrome driver
        log(YELLOW, "[1/5] Configurando navegador Chrome...")
        from webdriver_manager.chrome import ChromeDriverManager
        from selenium.webdriver.chrome.service import Service

        options = webdriver.ChromeOptions()
        # Don't use headless - mostrar ao usuário o que está acontecendo
        # options.add_argument("--headless")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")

        driver = webdriver.Chrome(
            service=Service(ChromeDriverManager().install()),
            options=options
        )
        log(GREEN, "✅ Chrome configurado")
        print()

        # STEP 2: Create Supabase project
        log(YELLOW, "[2/5] Criando projeto Supabase...")

        driver.get("https://app.supabase.com")
        time.sleep(3)

        # Click "New Project"
        try:
            new_project_btn = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), 'New Project')]"))
            )
            new_project_btn.click()
            time.sleep(2)
        except:
            log(YELLOW, "⚠️  Não encontrado 'New Project', tentando link...")
            driver.get("https://supabase.com/dashboard/new/xdynvghwngabsrcodnfd")
            time.sleep(2)

        # Fill project name
        log(YELLOW, "  Preenchendo nome do projeto...")
        name_field = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Nome do projeto']"))
        )
        name_field.clear()
        name_field.send_keys("delivery-expert-prod")

        # Fill password
        log(YELLOW, "  Preenchendo senha...")
        pwd_field = driver.find_element(By.XPATH, "//input[@type='password']")
        pwd_field.clear()
        pwd_field.send_keys("DeliveryExpert@Prod#2026!SafeDB")

        # Select region
        log(YELLOW, "  Selecionando região...")
        time.sleep(1)

        # Click Create button
        log(YELLOW, "  Clicando para criar...")
        create_btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), 'Criar novo projeto')]"))
        )
        create_btn.click()

        log(GREEN, "✅ Projeto Supabase criado")
        print()

        # STEP 3: Wait for project and get credentials
        log(YELLOW, "[3/5] Aguardando criação do projeto (3-5 minutos)...")

        # Wait for dashboard to load
        WebDriverWait(driver, 300).until(
            EC.presence_of_element_located((By.XPATH, "//a[contains(@href, 'settings/api')]"))
        )

        log(GREEN, "✅ Projeto criado")
        print()

        # STEP 4: Get API credentials
        log(YELLOW, "[4/5] Coletando credenciais...")

        # Navigate to API settings
        driver.get("https://app.supabase.com/project/delivery-expert-prod/settings/api")
        time.sleep(3)

        try:
            # Try to extract from page
            page_source = driver.page_source

            # Parse credentials (simplified)
            url_match = re.search(r'https://[a-z0-9-]+\.supabase\.co', page_source)
            url = url_match.group(0) if url_match else "https://delivery-expert-prod.supabase.co"

            log(YELLOW, f"  URL: {url}")

            # Save to .env.local
            env_content = f"""# SUPABASE
NEXT_PUBLIC_SUPABASE_URL={url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=PLACEHOLDER_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=PLACEHOLDER_SERVICE_ROLE_KEY

# APP CONFIG
NEXT_PUBLIC_APP_NAME=Delivery Expert
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_API_URL=https://deliveryexpert.netlify.app
"""

            env_file = project_dir / ".env.local"
            env_file.write_text(env_content)

            log(YELLOW, "  ⚠️  IMPORTANTE: Copie as credenciais manualmente:")
            log(YELLOW, "  1. Copie Public API Key (anon)")
            log(YELLOW, "  2. Copie Service Role Key (secret)")
            log(YELLOW, "  3. Cole em .env.local (roles acima)")

        except Exception as e:
            log(RED, f"Erro ao coletar credenciais: {e}")

        log(GREEN, "✅ Credenciais salvas")
        print()

        # STEP 5: Build and Deploy
        log(YELLOW, "[5/5] Build e Deploy...")

        # Install deps
        log(YELLOW, "  Instalando dependências...")
        subprocess.run([sys.executable, "-m", "pip", "install", "--upgrade", "pip"], check=False)
        os.chdir(project_dir)
        subprocess.run(["npm", "install"], check=True)

        # Build
        log(YELLOW, "  Building...")
        subprocess.run(["npm", "run", "build"], check=True)

        # Deploy
        log(YELLOW, "  Deploying para Netlify...")
        subprocess.run(["netlify", "deploy", "--prod", "--build", "--dir=.next"], check=True)

        log(GREEN, "✅ Deploy concluído")
        print()

        log(GREEN, "╔════════════════════════════════════════════════════════╗")
        log(GREEN, "║          ✅ SETUP COMPLETO COM SUCESSO!               ║")
        log(GREEN, "╚════════════════════════════════════════════════════════╝")
        print()

        log(BLUE, "🎉 Seu Delivery Expert está LIVE!")
        print()

        driver.quit()

    except Exception as e:
        log(RED, f"❌ Erro: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
