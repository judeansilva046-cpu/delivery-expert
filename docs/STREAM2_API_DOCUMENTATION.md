# 📱 STREAM 2: API DOCUMENTATION & SDK SETUP

**Data:** 2026-06-24  
**Semana:** 1-4  
**Owner:** Dev Lead

---

## 1️⃣ API ENDPOINTS DOCUMENTATION (30+ Endpoints)

### Base URL
```
https://api.deliveryexpert.app/v1
```

### Authentication
```
All requests require Bearer token in Authorization header:
Authorization: Bearer eyJhbGc...
```

---

## 🔐 AUTHENTICATION ENDPOINTS (5)

### 1. POST /auth/signup
Criar nova conta

```
REQUEST:
POST /auth/signup HTTP/1.1
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "fullName": "John Doe",
  "restaurantName": "My Restaurant",
  "phone": "+55 11 99999-9999"
}

RESPONSE (200):
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "John Doe"
  },
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}

ERRORS:
400: Email já existe
422: Password não atende requisitos
500: Erro no servidor
```

### 2. POST /auth/login
Login com email e senha

```
REQUEST:
POST /auth/login HTTP/1.1
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

RESPONSE (200):
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "restaurantId": "uuid"
  },
  "token": "eyJhbGc...",
  "expiresIn": 3600
}

ERRORS:
401: Credenciais inválidas
429: Muitas tentativas
```

### 3. POST /auth/refresh
Renovar token expirado

```
REQUEST:
POST /auth/refresh HTTP/1.1
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}

RESPONSE (200):
{
  "token": "eyJhbGc...",
  "expiresIn": 3600
}
```

### 4. POST /auth/logout
Logout (opcional, para auditoria)

```
REQUEST:
POST /auth/logout HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "message": "Logout successful"
}
```

### 5. POST /auth/reset-password
Solicitar reset de senha

```
REQUEST:
POST /auth/reset-password HTTP/1.1
Content-Type: application/json

{
  "email": "user@example.com"
}

RESPONSE (200):
{
  "message": "Check your email for reset link"
}
```

---

## 🍽️ RECIPES ENDPOINTS (5)

### GET /recipes
Listar receitas

```
REQUEST:
GET /recipes?page=1&limit=20&sortBy=createdAt HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "data": [
    {
      "id": "uuid",
      "name": "Pasta Carbonara",
      "description": "Classic Italian pasta",
      "cmvPercentage": 28.5,
      "cost": 12.50,
      "price": 45.00,
      "ingredients": [
        {
          "id": "uuid",
          "name": "Pasta",
          "quantity": 500,
          "unit": "g",
          "cost": 2.50
        }
      ],
      "createdAt": "2026-06-20T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

### GET /recipes/:id
Obter detalhes de uma receita

```
REQUEST:
GET /recipes/uuid-123 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "id": "uuid-123",
  "name": "Pasta Carbonara",
  "description": "Classic Italian pasta",
  "yield": 4,
  "yieldUnit": "porções",
  "cmvPercentage": 28.5,
  "cost": 12.50,
  "price": 45.00,
  "ingredients": [
    {
      "id": "uuid",
      "ingredientId": "uuid",
      "name": "Pasta",
      "quantity": 500,
      "unit": "g",
      "costPer": 2.50,
      "totalCost": 2.50
    },
    {
      "id": "uuid",
      "ingredientId": "uuid",
      "name": "Eggs",
      "quantity": 3,
      "unit": "un",
      "costPer": 1.00,
      "totalCost": 3.00
    }
  ]
}
```

### POST /recipes
Criar nova receita

```
REQUEST:
POST /recipes HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "Pasta Carbonara",
  "description": "Classic Italian pasta",
  "yield": 4,
  "yieldUnit": "porções",
  "ingredients": [
    {
      "ingredientId": "uuid",
      "quantity": 500,
      "unit": "g"
    },
    {
      "ingredientId": "uuid",
      "quantity": 3,
      "unit": "un"
    }
  ]
}

RESPONSE (201):
{
  "id": "uuid-123",
  "name": "Pasta Carbonara",
  "cmvPercentage": 28.5,
  "cost": 12.50,
  "createdAt": "2026-06-24T10:30:00Z"
}
```

### PUT /recipes/:id
Atualizar receita

```
REQUEST:
PUT /recipes/uuid-123 HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "Pasta Carbonara",
  "description": "Classic Italian pasta - Updated",
  "ingredients": [
    {
      "ingredientId": "uuid",
      "quantity": 400,
      "unit": "g"
    }
  ]
}

RESPONSE (200):
{
  "id": "uuid-123",
  "name": "Pasta Carbonara",
  "cmvPercentage": 25.8,
  "updatedAt": "2026-06-24T11:00:00Z"
}
```

### DELETE /recipes/:id
Deletar receita

```
REQUEST:
DELETE /recipes/uuid-123 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (204):
(No content)
```

---

## 📦 INVENTORY ENDPOINTS (5)

### GET /inventory
Listar itens de inventário

```
REQUEST:
GET /inventory?search=flour&sortBy=quantity HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "data": [
    {
      "id": "uuid",
      "name": "All-purpose Flour",
      "quantity": 50,
      "unit": "kg",
      "status": "in_stock",
      "minThreshold": 10,
      "lastUpdated": "2026-06-24T09:00:00Z"
    }
  ]
}
```

### GET /inventory/:id
Obter detalhes do item

```
REQUEST:
GET /inventory/uuid-456 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "id": "uuid-456",
  "name": "All-purpose Flour",
  "quantity": 50,
  "unit": "kg",
  "minThreshold": 10,
  "maxThreshold": 100,
  "lastMovement": "2026-06-24T09:00:00Z",
  "movements": [
    {
      "id": "uuid",
      "type": "in",
      "quantity": 25,
      "date": "2026-06-24T09:00:00Z",
      "reference": "Purchase #123"
    }
  ]
}
```

### POST /inventory
Criar novo item

```
REQUEST:
POST /inventory HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "All-purpose Flour",
  "unit": "kg",
  "quantity": 50,
  "minThreshold": 10,
  "maxThreshold": 100,
  "cost": 5.50
}

RESPONSE (201):
{
  "id": "uuid-456",
  "name": "All-purpose Flour",
  "quantity": 50,
  "status": "in_stock"
}
```

### PUT /inventory/:id
Atualizar item

```
REQUEST:
PUT /inventory/uuid-456 HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "quantity": 60,
  "minThreshold": 15,
  "maxThreshold": 120
}

RESPONSE (200):
{
  "id": "uuid-456",
  "quantity": 60,
  "status": "in_stock"
}
```

### DELETE /inventory/:id
Deletar item

```
REQUEST:
DELETE /inventory/uuid-456 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (204):
(No content)
```

---

## 🛒 PURCHASES ENDPOINTS (5)

### GET /purchases
Listar pedidos de compra

```
REQUEST:
GET /purchases?status=pending&page=1 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "data": [
    {
      "id": "uuid",
      "supplierId": "uuid",
      "supplierName": "Supplier Inc",
      "status": "pending",
      "totalAmount": 1250.50,
      "createdAt": "2026-06-24T10:00:00Z",
      "expectedDelivery": "2026-06-26T00:00:00Z"
    }
  ]
}
```

### GET /purchases/:id
Obter detalhes do pedido

```
REQUEST:
GET /purchases/uuid-789 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "id": "uuid-789",
  "supplierId": "uuid",
  "status": "delivered",
  "items": [
    {
      "id": "uuid",
      "name": "Tomato",
      "quantity": 20,
      "unit": "kg",
      "unitPrice": 5.50,
      "totalPrice": 110.00
    }
  ],
  "totalAmount": 1250.50,
  "deliveredAt": "2026-06-24T14:30:00Z"
}
```

### POST /purchases
Criar novo pedido

```
REQUEST:
POST /purchases HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "supplierId": "uuid",
  "items": [
    {
      "inventoryId": "uuid",
      "quantity": 20,
      "unit": "kg",
      "unitPrice": 5.50
    }
  ],
  "expectedDelivery": "2026-06-26T00:00:00Z"
}

RESPONSE (201):
{
  "id": "uuid-789",
  "status": "pending",
  "totalAmount": 1250.50
}
```

### PUT /purchases/:id
Atualizar pedido

```
REQUEST:
PUT /purchases/uuid-789 HTTP/1.1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "status": "delivered",
  "deliveredAt": "2026-06-24T14:30:00Z"
}

RESPONSE (200):
{
  "id": "uuid-789",
  "status": "delivered"
}
```

### DELETE /purchases/:id
Cancelar pedido

```
REQUEST:
DELETE /purchases/uuid-789 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (204):
(No content)
```

---

## 👥 SUPPLIERS ENDPOINTS (5)

### GET /suppliers
Listar fornecedores

```
REQUEST:
GET /suppliers HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "data": [
    {
      "id": "uuid",
      "name": "Supplier Inc",
      "email": "contact@supplier.com",
      "phone": "+55 11 3456-7890",
      "status": "active"
    }
  ]
}
```

### GET /suppliers/:id
Obter detalhes do fornecedor

```
RESPONSE (200):
{
  "id": "uuid",
  "name": "Supplier Inc",
  "email": "contact@supplier.com",
  "phone": "+55 11 3456-7890",
  "address": "Rua X, 123",
  "city": "São Paulo",
  "state": "SP",
  "zip": "01234-567",
  "documents": {
    "cnpj": "12.345.678/0001-90",
    "ie": "123.456.789.012"
  }
}
```

### POST /suppliers
Criar fornecedor

```
REQUEST:
{
  "name": "Supplier Inc",
  "email": "contact@supplier.com",
  "phone": "+55 11 3456-7890",
  "address": "Rua X, 123",
  "city": "São Paulo"
}

RESPONSE (201):
{
  "id": "uuid",
  "name": "Supplier Inc",
  "status": "active"
}
```

### PUT /suppliers/:id / DELETE /suppliers/:id
(Similar às receitas)

---

## 💰 FINANCE ENDPOINTS (5)

### GET /transactions
Listar transações

```
REQUEST:
GET /transactions?startDate=2026-06-01&endDate=2026-06-30 HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "data": [
    {
      "id": "uuid",
      "type": "income",
      "category": "sales",
      "amount": 1250.50,
      "description": "Sales - Pasta Carbonara",
      "date": "2026-06-24T12:00:00Z"
    }
  ],
  "summary": {
    "totalIncome": 15000.00,
    "totalExpense": 5250.50,
    "net": 9749.50
  }
}
```

### POST /transactions
Registrar transação

```
REQUEST:
{
  "type": "expense",
  "category": "food_cost",
  "amount": 250.50,
  "description": "Ingredientes - Compra Supplier Inc",
  "date": "2026-06-24T10:00:00Z"
}

RESPONSE (201):
{
  "id": "uuid",
  "type": "expense",
  "amount": 250.50,
  "status": "recorded"
}
```

### GET /analytics/dashboard
Dashboard com métricas

```
REQUEST:
GET /analytics/dashboard?period=month HTTP/1.1
Authorization: Bearer eyJhbGc...

RESPONSE (200):
{
  "period": "June 2026",
  "revenue": 15000.00,
  "expenses": 5250.50,
  "cmvPercentage": 28.5,
  "netProfit": 9749.50,
  "profitMargin": 65.0,
  "topDishes": [
    { "name": "Pasta Carbonara", "revenue": 2500.00 }
  ]
}
```

---

## 2️⃣ SDK TYPESCRIPT - INSTALAÇÃO

### Passo 1: Criar SDK Package

```bash
cd apps/
mkdir delivery-expert-sdk-ts
cd delivery-expert-sdk-ts
npm init -y
```

### Passo 2: Estrutura Base

**package.json**:

```json
{
  "name": "@delivery-expert/sdk",
  "version": "1.0.0",
  "description": "TypeScript SDK for Delivery Expert API",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "test": "jest",
    "publish": "npm publish"
  },
  "dependencies": {
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0"
  }
}
```

**src/index.ts**:

```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';

export interface ClientConfig {
  apiKey: string;
  baseURL?: string;
  timeout?: number;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignupData extends AuthCredentials {
  fullName: string;
  restaurantName: string;
  phone: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
  };
  token: string;
  refreshToken: string;
}

export class DeliveryExpertClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor(config: ClientConfig) {
    this.client = axios.create({
      baseURL: config.baseURL || 'https://api.deliveryexpert.app/v1',
      timeout: config.timeout || 30000,
    });

    // Interceptor para adicionar token
    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    // Interceptor para erros
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.token = null;
          // Trigger refresh token logic
        }
        throw error;
      }
    );
  }

  // ========== AUTHENTICATION ==========

  async signup(data: SignupData): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/signup', data);
    this.token = response.data.token;
    return response.data;
  }

  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      '/auth/login',
      credentials
    );
    this.token = response.data.token;
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
    this.token = null;
  }

  async resetPassword(email: string): Promise<void> {
    await this.client.post('/auth/reset-password', { email });
  }

  // ========== RECIPES ==========

  async getRecipes(page = 1, limit = 20) {
    const response = await this.client.get('/recipes', {
      params: { page, limit },
    });
    return response.data;
  }

  async getRecipe(id: string) {
    const response = await this.client.get(`/recipes/${id}`);
    return response.data;
  }

  async createRecipe(data: any) {
    const response = await this.client.post('/recipes', data);
    return response.data;
  }

  async updateRecipe(id: string, data: any) {
    const response = await this.client.put(`/recipes/${id}`, data);
    return response.data;
  }

  async deleteRecipe(id: string) {
    await this.client.delete(`/recipes/${id}`);
  }

  // ========== INVENTORY ==========

  async getInventory() {
    const response = await this.client.get('/inventory');
    return response.data;
  }

  async getInventoryItem(id: string) {
    const response = await this.client.get(`/inventory/${id}`);
    return response.data;
  }

  async createInventoryItem(data: any) {
    const response = await this.client.post('/inventory', data);
    return response.data;
  }

  async updateInventoryItem(id: string, data: any) {
    const response = await this.client.put(`/inventory/${id}`, data);
    return response.data;
  }

  // ========== PURCHASES ==========

  async getPurchases() {
    const response = await this.client.get('/purchases');
    return response.data;
  }

  async createPurchase(data: any) {
    const response = await this.client.post('/purchases', data);
    return response.data;
  }

  async updatePurchaseStatus(id: string, status: string) {
    const response = await this.client.put(`/purchases/${id}`, { status });
    return response.data;
  }

  // ========== SUPPLIERS ==========

  async getSuppliers() {
    const response = await this.client.get('/suppliers');
    return response.data;
  }

  async createSupplier(data: any) {
    const response = await this.client.post('/suppliers', data);
    return response.data;
  }

  // ========== FINANCE ==========

  async getTransactions(startDate?: string, endDate?: string) {
    const response = await this.client.get('/transactions', {
      params: { startDate, endDate },
    });
    return response.data;
  }

  async recordTransaction(data: any) {
    const response = await this.client.post('/transactions', data);
    return response.data;
  }

  async getDashboard() {
    const response = await this.client.get('/analytics/dashboard');
    return response.data;
  }
}

export default DeliveryExpertClient;
```

### Passo 3: Usar o SDK

```typescript
// Exemplo: React Component
import { DeliveryExpertClient } from '@delivery-expert/sdk';

const client = new DeliveryExpertClient({
  apiKey: process.env.REACT_APP_API_KEY || '',
});

async function exampleUsage() {
  try {
    // Login
    const auth = await client.login({
      email: 'user@example.com',
      password: 'password123',
    });
    console.log('Login successful:', auth.user);

    // Get recipes
    const recipes = await client.getRecipes();
    console.log('Recipes:', recipes);

    // Create inventory item
    const item = await client.createInventoryItem({
      name: 'Tomato',
      quantity: 50,
      unit: 'kg',
    });
    console.log('Created:', item);

  } catch (error) {
    console.error('Error:', error);
  }
}
```

---

## 3️⃣ EXEMPLOS DE INTEGRAÇÃO

### React Example

```typescript
// hooks/useDeliveryExpert.ts
import { useState, useCallback } from 'react';
import { DeliveryExpertClient } from '@delivery-expert/sdk';

const client = new DeliveryExpertClient({
  apiKey: process.env.REACT_APP_API_KEY || '',
});

export function useRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await client.getRecipes();
      setRecipes(data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  return { recipes, loading, fetchRecipes };
}
```

### Vue.js Example

```typescript
// composables/useDeliveryExpert.ts
import { ref } from 'vue';
import { DeliveryExpertClient } from '@delivery-expert/sdk';

const client = new DeliveryExpertClient({
  apiKey: import.meta.env.VITE_API_KEY,
});

export function useRecipes() {
  const recipes = ref([]);
  const loading = ref(false);

  const fetchRecipes = async () => {
    loading.value = true;
    try {
      const data = await client.getRecipes();
      recipes.value = data.data;
    } finally {
      loading.value = false;
    }
  };

  return { recipes, loading, fetchRecipes };
}
```

### CLI Example

```bash
# npm install -g @delivery-expert/cli

de-expert login
# Email: user@example.com
# Password: ****

de-expert recipes list
de-expert inventory get tomato
de-expert purchase create --supplier "Supplier Inc" --items "tomato:50kg"
```

---

## ✅ CHECKLIST STREAM 2 (Semana 1)

- [ ] API endpoints documentados (30+)
- [ ] Swagger/OpenAPI live
- [ ] SDK TypeScript estruturado
- [ ] Exemplos React criados
- [ ] Exemplos Vue criados
- [ ] CLI pronto (básico)
- [ ] Webhook system estruturado
- [ ] Rate limiting configurado

---

**Próximo:** Ir para [STREAM3_GROWTH_SETUP.md](STREAM3_GROWTH_SETUP.md)
