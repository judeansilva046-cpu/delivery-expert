#!/bin/bash

# ============================================
# DELIVERY EXPERT - SETUP & DEPLOYMENT SCRIPT
# ============================================

set -e  # Exit on error

echo "🚀 DELIVERY EXPERT - AUTOMATED SETUP"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================
# STEP 1: Verify Node.js and npm
# ============================================
echo -e "${YELLOW}📋 Step 1: Checking Node.js and npm...${NC}"
node --version
npm --version
echo ""

# ============================================
# STEP 2: Install Dependencies
# ============================================
echo -e "${YELLOW}📋 Step 2: Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# ============================================
# STEP 3: Build Project
# ============================================
echo -e "${YELLOW}📋 Step 3: Building project...${NC}"
npm run build
echo -e "${GREEN}✅ Build successful${NC}"
echo ""

# ============================================
# STEP 4: Check Netlify CLI
# ============================================
echo -e "${YELLOW}📋 Step 4: Checking Netlify CLI...${NC}"
if ! command -v netlify &> /dev/null; then
    echo -e "${YELLOW}Installing Netlify CLI...${NC}"
    npm install -g netlify-cli
fi
netlify --version
echo ""

# ============================================
# STEP 5: Deploy to Netlify
# ============================================
echo -e "${YELLOW}📋 Step 5: Deploying to Netlify...${NC}"
echo -e "${YELLOW}You will need to login to Netlify in your browser...${NC}"
echo ""

# Deploy with Netlify CLI
netlify deploy --prod --build --dir=.next

echo ""
echo -e "${GREEN}✅ DEPLOYMENT COMPLETE!${NC}"
echo ""
echo "🎉 Your project is now live on Netlify!"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Add environment variables in Netlify dashboard"
echo "2. Configure Supabase credentials"
echo "3. Test the deployed application"
echo ""
