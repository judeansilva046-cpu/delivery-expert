# 📈 STREAM 3: GROWTH & MARKETING SETUP

**Data:** 2026-06-24  
**Semana:** 1-2  
**Owner:** Head of Growth

---

## 1️⃣ HUBSPOT CRM - CONFIGURAÇÃO COMPLETA

### Passo 1: Criar Conta

1. Acesse https://www.hubspot.com/pricing
2. Clique em "Get HubSpot free"
3. Preencha formulário:
   - Email: growth@deliveryexpert.app
   - Empresa: Delivery Expert
   - Tamanho: 11-50 pessoas
4. Verificar email e criar senha

### Passo 2: Setup Inicial

**Portal Settings:**
- [ ] Configurar nome da empresa: "Delivery Expert"
- [ ] Logo upload
- [ ] Timezone: America/Sao_Paulo
- [ ] Idioma: Português

**Users & Permissions:**
- [ ] Growth Lead: Admin
- [ ] Sales Rep 1: Sales Manager
- [ ] Sales Rep 2: Sales Manager

### Passo 3: Configurar Contacts

Importar/criar contatos:

```csv
# contacts.csv
Email,First Name,Last Name,Company,Title,Phone
joao@restaurante.com,João,Silva,Restaurante X,Owner,+55 11 98765-4321
maria@pizzaria.com,Maria,Santos,Pizzaria Y,Manager,+55 11 87654-3210
...
```

**Importar:**
1. Acesse Contacts → Import
2. Upload contacts.csv
3. Map columns
4. Choose duplicate handling: "Update existing"

### Passo 4: Configurar Funil de Vendas

**5 Sales Stages:**

```
1. SUBSCRIBER (Leads iniciais)
   └─ Contatos que se inscrevem na newsletter
   └─ Próximo: SALES_QUALIFIED_LEAD

2. SALES_QUALIFIED_LEAD (MQL → SQL)
   └─ Leads que preenchem formulário ou clicam demo
   └─ Próximo: DEMO_SCHEDULED

3. DEMO_SCHEDULED
   └─ Demo agendada com sales
   └─ Próximo: NEGOTIATION

4. NEGOTIATION (Em discussão)
   └─ Negociando preço/termos
   └─ Próximo: CLOSED_WON ou CLOSED_LOST

5. CLOSED_WON (Cliente)
   └─ Contrato assinado
   └─ Próximo: Entrada em CUSTOMER (estágio diferente)
```

**Criar em HubSpot:**
1. Acesse Deals → Pipelines
2. Criar novo pipeline: "Restaurant Sales"
3. Adicionar 5 stages como acima
4. Configurar default deal properties

### Passo 5: Automações de Email

**Automation 1: Welcome Series (para Subscribers)**

Trigger: Contact created + Email is set
Delay: 0 minutos

```
Email 1: "Welcome to Delivery Expert! 🚀"
└─ Content: Visão geral da plataforma
└─ CTA: "Start Free Trial"
└─ Delay: Imediato

Email 2: "Here's What You're Missing 💡"
└─ Content: Case studies + ROI
└─ CTA: "Watch Demo"
└─ Delay: 2 dias

Email 3: "Need Help Getting Started?"
└─ Content: Offer de support
└─ CTA: "Schedule Demo"
└─ Delay: 4 dias
```

**Automation 2: Demo Scheduled (para SQL)**

Trigger: Deal created with stage = DEMO_SCHEDULED
Delay: 0 minutos

```
Email to Contact: "Your Demo is Scheduled!"
└─ Content: Confirmação + pre-call prep
└─ Attachment: Demo checklist

Email to Sales: "New Demo Scheduled"
└─ Content: Lead info + background
└─ CTA: "Prepare"
```

**Automation 3: Deal Won (para Closed Won)**

Trigger: Deal moved to CLOSED_WON
Delay: 0 minutos

```
Email: "Welcome to Delivery Expert! 🎉"
└─ Content: Onboarding checklist
└─ Link: Onboarding portal
└─ CTA: "Start Setup"
└─ Delay: Imediato

Slack notification: Sales team
```

### Passo 6: Configurar Dashboard de Vendas

**Dashboard Metrics:**

```
Real-time Cards:
├─ Contacts: 500+
├─ Deals in Pipeline: $250k
├─ Win Rate: 20%
├─ Average Deal Size: $6,000
├─ Sales Cycle: 14 dias

Charts:
├─ Pipeline by Stage (bar chart)
├─ Deals Won This Month (line chart)
├─ Contact Sources (pie chart)
└─ Deal Close Forecast (forecast chart)
```

**Criar:**
1. Acesse Dashboards → Create Dashboard
2. Add cards:
   - Deal value by stage
   - Won deals this month
   - Contact acquisition source
   - Sales rep performance

### Passo 7: Integrar com Website

**Criar Forms no HubSpot:**

```
Form 1: Newsletter Signup
└─ Fields: Email, Full Name, Company
└─ Submit action: Add to list "Newsletter Subscribers"
└─ Success message: "Check your email!"

Form 2: Request Demo
└─ Fields: Email, Full Name, Company, Phone, Date
└─ Submit action: Create Deal + Schedule demo
└─ Success message: "Demo scheduled! Check email for details"

Form 3: Free Trial Signup
└─ Fields: Email, Password, Restaurant Name
└─ Submit action: Create contact + Create trial deal
└─ Success message: "Welcome! Check email to verify"
```

**Embed em website:**
1. Acesse Forms → [Form name] → Publish
2. Copiar embed code
3. Adicionar em página HTML

---

## 2️⃣ LANDING PAGE REDESIGN

### Arquivo: landing-page.html

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Delivery Expert - Gestão Inteligente para Restaurantes</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; color: #111827; }
    .hero { background: linear-gradient(135deg, #7C5CFF 0%, #5B3DF5 100%); color: white; padding: 100px 20px; text-align: center; }
    .hero h1 { font-size: 3.5rem; margin-bottom: 20px; font-weight: bold; }
    .hero p { font-size: 1.25rem; margin-bottom: 40px; opacity: 0.9; max-width: 600px; margin-left: auto; margin-right: auto; }
    .cta-button { display: inline-block; background: white; color: #7C5CFF; padding: 15px 40px; border-radius: 8px; font-weight: bold; text-decoration: none; transition: all 0.3s; }
    .cta-button:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(0,0,0,0.2); }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
    .section { padding: 80px 20px; }
    .section-title { font-size: 2.5rem; font-weight: bold; margin-bottom: 50px; text-align: center; }
    .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 30px; }
    .feature-card { padding: 30px; border: 1px solid #E5E7EB; border-radius: 12px; transition: all 0.3s; }
    .feature-card:hover { box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
    .feature-icon { font-size: 3rem; margin-bottom: 15px; }
    .testimonials { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; }
    .testimonial { padding: 30px; background: #F9FAFB; border-radius: 12px; }
    .testimonial-text { font-size: 1.1rem; margin-bottom: 20px; font-style: italic; }
    .testimonial-author { font-weight: bold; }
    .pricing { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
    .pricing-card { padding: 40px 30px; border: 2px solid #E5E7EB; border-radius: 12px; text-align: center; }
    .pricing-card.featured { border-color: #7C5CFF; box-shadow: 0 10px 30px rgba(124, 92, 255, 0.2); }
    .price { font-size: 2.5rem; font-weight: bold; margin: 20px 0; }
    .footer { background: #111827; color: white; padding: 50px 20px; text-align: center; }
  </style>
</head>
<body>
  <!-- HERO SECTION -->
  <section class="hero">
    <div class="container">
      <h1>Gestão Inteligente para Restaurantes</h1>
      <p>Delivery Expert reduz desperdícios em 15-20%, aumenta lucro e simplifica operações. Tudo em uma plataforma.</p>
      <a href="#cta" class="cta-button">Comece seu Teste Gratuito</a>
    </div>
  </section>

  <!-- PROBLEM SECTION -->
  <section class="section" style="background: #F9FAFB;">
    <div class="container">
      <h2 class="section-title">Qual é o Problema?</h2>
      <div style="max-width: 600px; margin: 0 auto; font-size: 1.1rem; line-height: 1.8;">
        <p>Restaurantes tradicionais perdem <strong>15-20% do lucro</strong> em:</p>
        <ul style="margin: 20px 0 0 20px; text-align: left;">
          <li>Desperdícios de alimentos</li>
          <li>Desorganização de estoque</li>
          <li>Falta de controle financeiro</li>
          <li>Compras ineficientes</li>
          <li>Falta de visibilidade de custos</li>
        </ul>
        <p style="margin-top: 20px;">Sem ferramentas adequadas, é impossível otimizar.</p>
      </div>
    </div>
  </section>

  <!-- SOLUTION SECTION -->
  <section class="section">
    <div class="container">
      <h2 class="section-title">A Solução: Delivery Expert</h2>
      <div class="features">
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h3>Dashboard em Tempo Real</h3>
          <p>Veja KPIs críticos, faturamento, CMV% e lucro em um só lugar.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📦</div>
          <h3>Gestão de Estoque</h3>
          <p>Controle automático de inventário com alertas de baixo estoque.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🍽️</div>
          <h3>Fichas Técnicas</h3>
          <p>Crie receitas com custo calculado automaticamente (CMV%).</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">💰</div>
          <h3>Controle Financeiro</h3>
          <p>Rastreie receitas, despesas e visualize relatórios.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">👥</div>
          <h3>Gestão de Equipe</h3>
          <p>Gerenciar usuários, permissões e escalas de trabalho.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🤖</div>
          <h3>IA Assistente</h3>
          <p>Recomendações inteligentes para otimizar cardápio e custos.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- TESTIMONIALS SECTION -->
  <section class="section" style="background: #F9FAFB;">
    <div class="container">
      <h2 class="section-title">O Que Nossos Clientes Dizem</h2>
      <div class="testimonials">
        <div class="testimonial">
          <div class="testimonial-text">"Delivery Expert reduziu nossos custos em 18% no primeiro mês. Fantástico!"</div>
          <div class="testimonial-author">João Silva, Restaurante X</div>
        </div>
        <div class="testimonial">
          <div class="testimonial-text">"Agora tenho visibilidade total de desperdícios. Sistema simples e eficaz."</div>
          <div class="testimonial-author">Maria Santos, Pizzaria Y</div>
        </div>
        <div class="testimonial">
          <div class="testimonial-text">"Melhor investimento que fiz para meu restaurante. ROI em 2 meses!"</div>
          <div class="testimonial-author">Carlos Oliveira, Churrascaria Z</div>
        </div>
      </div>
    </div>
  </section>

  <!-- PRICING SECTION -->
  <section class="section" id="pricing">
    <div class="container">
      <h2 class="section-title">Preços Simples e Justos</h2>
      <div class="pricing">
        <div class="pricing-card">
          <h3>GRÁTIS</h3>
          <div class="price">$0</div>
          <p style="color: #6B7280; margin-bottom: 30px;">Para começar</p>
          <ul style="text-align: left; margin-bottom: 30px; line-height: 2;">
            <li>✓ 1 restaurante</li>
            <li>✓ Fichas técnicas</li>
            <li>✓ Estoque básico</li>
            <li>✗ Compras</li>
            <li>✗ Financeiro avançado</li>
          </ul>
          <a href="#cta" class="cta-button" style="display: block;">Começar</a>
        </div>
        <div class="pricing-card featured">
          <h3>PRO</h3>
          <div class="price" style="color: #7C5CFF;">$500</div>
          <p style="color: #6B7280; margin-bottom: 30px;">Por mês (recomendado)</p>
          <ul style="text-align: left; margin-bottom: 30px; line-height: 2;">
            <li>✓ 1 restaurante</li>
            <li>✓ Fichas técnicas</li>
            <li>✓ Estoque completo</li>
            <li>✓ Compras + Fornecedores</li>
            <li>✓ Financeiro completo</li>
            <li>✓ IA Assistente</li>
            <li>✓ 10 usuários</li>
          </ul>
          <a href="#cta" class="cta-button">Testar Grátis</a>
        </div>
        <div class="pricing-card">
          <h3>ENTERPRISE</h3>
          <div class="price">Custom</div>
          <p style="color: #6B7280; margin-bottom: 30px;">Para grandes redes</p>
          <ul style="text-align: left; margin-bottom: 30px; line-height: 2;">
            <li>✓ Múltiplas localizações</li>
            <li>✓ Todas as features</li>
            <li>✓ API acesso</li>
            <li>✓ SSO/SAML</li>
            <li>✓ Suporte dedicado</li>
            <li>✓ Custom integrations</li>
            <li>✓ Usuários ilimitados</li>
          </ul>
          <a href="#contact" class="cta-button">Fale Conosco</a>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA SECTION -->
  <section class="hero" id="cta">
    <div class="container">
      <h2>Pronto para Crescer?</h2>
      <p>14 dias de teste gratuito, sem cartão de crédito necessário</p>
      <a href="https://app.deliveryexpert.app/signup" class="cta-button">Criar Conta Grátis</a>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="container">
      <p>&copy; 2026 Delivery Expert. Todos os direitos reservados.</p>
      <p style="margin-top: 20px; font-size: 0.9rem;">
        <a href="#" style="color: white; text-decoration: none; margin: 0 15px;">Privacidade</a>
        <a href="#" style="color: white; text-decoration: none; margin: 0 15px;">Termos</a>
        <a href="#" style="color: white; text-decoration: none; margin: 0 15px;">Contato</a>
      </p>
    </div>
  </footer>
</body>
</html>
```

### Implementar em Next.js

**app/(marketing)/page.tsx**:

```typescript
export default function HomePage() {
  return (
    <div>
      <section className="hero">
        <div className="container">
          <h1>Gestão Inteligente para Restaurantes</h1>
          <p>Delivery Expert reduz desperdícios em 15-20%, aumenta lucro e simplifica operações.</p>
          <Link href="/signup" className="cta-button">
            Comece seu Teste Gratuito
          </Link>
        </div>
      </section>

      {/* Repeat other sections */}
    </div>
  );
}
```

---

## 3️⃣ PRICING PAGE

**app/(marketing)/pricing/page.tsx**:

```typescript
export default function PricingPage() {
  return (
    <div className="section">
      <h1 className="section-title">Preços Simples e Justos</h1>
      
      <div className="pricing-comparison">
        {/* FREE vs PRO vs ENTERPRISE comparison table */}
      </div>

      <div className="faq">
        <h2>Perguntas Frequentes</h2>
        <details>
          <summary>Posso mudar de plano?</summary>
          <p>Sim, você pode fazer upgrade/downgrade a qualquer momento.</p>
        </details>
        {/* More FAQs */}
      </div>
    </div>
  );
}
```

---

## 4️⃣ SALES DECK (PowerPoint/Gamma)

**Estrutura de 15-20 slides:**

1. **Slide 1: Title**
   - "Delivery Expert - Transforme sua Gestão"

2. **Slide 2: The Problem**
   - "15-20% de perdas em custos"
   - "Sem visibilidade"

3. **Slide 3-5: Solution** 
   - Features principais (Dashboard, Estoque, Receitas)

4. **Slide 6-8: Customer Success**
   - Case studies com métricas

5. **Slide 9: Pricing**
   - 3 tiers com features

6. **Slide 10: Demo** (live ou video)

7. **Slide 11: Timeline**
   - Setup: 1 dia
   - ROI: 2 meses

8. **Slide 12: Próximos Passos**
   - Trial gratuito
   - Demo agendada

---

## ✅ CHECKLIST STREAM 3 (Semana 1-2)

### Semana 1
- [ ] HubSpot account criada
- [ ] Contatos importados (50+)
- [ ] Funil de vendas configurado
- [ ] 3 email automations ativas
- [ ] Dashboard de vendas criado
- [ ] Forms criados (newsletter, demo, trial)

### Semana 2
- [ ] Landing page redesenada e publicada
- [ ] Pricing page online
- [ ] Sales deck finalizado
- [ ] Prospecting iniciado (50 contatos)
- [ ] Primeira campanha de email enviada
- [ ] Meta: 5+ leads qualificados

---

**Próximo:** Ir para [STREAM4_KB_SETUP.md](STREAM4_KB_SETUP.md)
