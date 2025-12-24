# ORKIO Frontend - Versão Corrigida para Railway

Frontend robusto para ORKIO que resolve o bug **"Cannot POST /api/admin/login"** através de configuração de API_BASE em runtime.

## 🔧 O Que Foi Corrigido

| Problema | Solução |
|----------|---------|
| API_BASE vazio causando requests para `/api/*` no frontend | API_BASE resolvido em runtime via `/config.js` |
| Configuração congelada no build (Vite) | Servidor Express injeta `ORKIO_API_BASE` dinamicamente |
| Sem bloqueio se API não estiver configurada | `ApiConfigCheck` bloqueia UI com mensagem clara |
| Requests indo para domínio errado | Todas as chamadas usam `API_BASE` completo (nunca relativo) |

## 🚀 Deploy no Railway

### 1. Configurar Variáveis de Ambiente

No painel do Railway, defina **exatamente**:

```
ORKIO_API_BASE=https://seu-backend-railway.up.railway.app
```

**Importante**: Sem a barra final (`/`). Exemplo correto:
- ✅ `https://orkio-backend.up.railway.app`
- ❌ `https://orkio-backend.up.railway.app/`

### 2. Build Command

```bash
npm ci && npm run build
```

### 3. Start Command

```bash
npm run start
```

### 4. Port

A porta é automaticamente detectada via `process.env.PORT` (padrão: 3000).

## 🧪 Validação Após Deploy

### Passo 1: Verificar `/config.js`

Abra no navegador:
```
https://seu-frontend-railway.up.railway.app/config.js
```

Deve exibir:
```javascript
window.__ORKIO_API_BASE__ = "https://seu-backend-railway.up.railway.app";
```

Se exibir `window.__ORKIO_API_BASE__ = "";` → **ORKIO_API_BASE não está configurada**.

### Passo 2: Verificar Network no DevTools

1. Abra DevTools (F12)
2. Vá para aba **Network**
3. Tente fazer login
4. Procure por requisições `POST` para `/api/admin/login` ou `/api/auth/login`
5. Verifique que o **domínio é do backend**, não do frontend

**Correto:**
```
POST https://seu-backend-railway.up.railway.app/api/admin/login
```

**Errado:**
```
POST https://seu-frontend-railway.up.railway.app/api/admin/login
```

### Passo 3: Testar Login

**Credenciais de demonstração** (configure no backend):
- **Usuário**: `user@orkio.com` / `password123`
- **Admin**: `admin@orkio.com` / `password123`

Após login bem-sucedido:
- User → Redireciona para `/app`
- Admin → Redireciona para `/admin`

### Passo 4: Testar Persistência

1. Faça login
2. Recarregue a página (F5)
3. Deve permanecer logado e na mesma rota

## 📁 Estrutura do Projeto

```
client/
  public/
    config.js              # Fallback para desenvolvimento
  src/
    lib/
      api.ts               # API client robusto com API_BASE
    components/
      ApiConfigCheck.tsx   # Bloqueia UI se API não configurada
      RouteGuards.tsx      # Proteção de rota por role
    contexts/
      AuthContext.tsx      # Autenticação global
    pages/
      Login.tsx            # Login unificado
      UserConsole.tsx      # Console do usuário
      AdminConsole.tsx     # Console do admin
    App.tsx                # Roteamento + ApiConfigCheck
server/
  index.ts                 # Express que serve /config.js em runtime
package.json
```

## 🔐 Fluxo de Autenticação

```
1. Usuário acessa /login
2. Insere email + senha
3. Frontend carrega /config.js (já configurado pelo servidor)
4. API_BASE é resolvido: window.__ORKIO_API_BASE__
5. POST {API_BASE}/api/auth/login (ou /api/admin/login)
6. Backend retorna JWT
7. Frontend salva token em localStorage
8. Frontend chama GET {API_BASE}/api/me
9. Redireciona por role:
   - role === "admin" → /admin
   - role === "user" → /app
```

## ⚙️ Resolução de API_BASE (Ordem de Prioridade)

O frontend tenta resolver `API_BASE` nesta ordem:

1. **`window.__ORKIO_API_BASE__`** (runtime, injetado por `/config.js`)
2. **`import.meta.env.VITE_ORKIO_API_BASE`** (build-time, fallback)
3. **Se vazio** → Bloqueia UI com mensagem: "Defina ORKIO_API_BASE"

**Nunca** permite requests com caminho relativo (`/api/...`).

## 🛠️ Desenvolvimento Local

### Instalação

```bash
npm install
```

### Dev Server

```bash
npm run dev
```

Acesse `http://localhost:5173` (Vite dev server)

O frontend tentará conectar ao backend em `http://localhost:3000` (ou conforme configurado).

### Build Local

```bash
npm run build
```

Gera:
- `dist/public/` - Arquivos estáticos (HTML, CSS, JS)
- `dist/index.js` - Servidor Node.js compilado

### Testar Build Localmente

```bash
npm run build
ORKIO_API_BASE=https://seu-backend.com npm run start
```

Acesse `http://localhost:3000`

## 📝 Endpoints Esperados do Backend

O frontend espera que o backend implemente:

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/auth/login` | Login de usuário |
| `POST` | `/api/admin/login` | Login de admin |
| `GET` | `/api/me` | Dados do usuário autenticado |
| `GET` | `/api/admin/users` | Lista de usuários (admin) |
| `POST` | `/api/admin/users/:id/approve` | Aprovar usuário (admin) |
| `POST` | `/api/admin/users/:id/reject` | Rejeitar usuário (admin) |
| `POST` | `/api/admin/openai-key` | Salvar chave OpenAI (admin) |

**Respostas esperadas:**

```json
// POST /api/auth/login
{ "token": "eyJhbGc..." }

// GET /api/me
{ "me": { "role": "user|admin", "email": "...", "name": "..." } }

// GET /api/admin/users
{ "users": [{ "id": "...", "email": "...", "role": "...", "status": "..." }] }
```

## 🚨 Troubleshooting

### "Cannot POST /api/admin/login"

**Causa**: API_BASE está vazio ou errado.

**Solução**:
1. Verifique se `/config.js` retorna `window.__ORKIO_API_BASE__` correto
2. Verifique se `ORKIO_API_BASE` está definida no Railway
3. Recarregue a página

### "API não configurada. Defina ORKIO_API_BASE"

**Causa**: Nenhuma das fontes de API_BASE retornou um valor válido.

**Solução**:
1. Defina `ORKIO_API_BASE` no Railway
2. Redeploy
3. Recarregue a página

### Login funciona mas não redireciona

**Causa**: `GET /api/me` falhou ou retornou formato inesperado.

**Solução**:
1. Verifique DevTools → Network → `/api/me`
2. Verifique se o backend retorna `{ me: { role, email, name } }`
3. Verifique se o token é válido

### Requests vão para o frontend, não para o backend

**Causa**: API_BASE está vazio (requests caem para relativo `/api/...`).

**Solução**: Mesmo que acima.

## 📦 Dependências Principais

- **React 19** - Framework
- **Vite 7** - Build tool
- **Wouter** - Roteamento client-side
- **Tailwind CSS 4** - Estilização
- **shadcn/ui** - Componentes UI
- **Express** - Servidor Node.js para produção

## 🔄 CI/CD

O projeto está pronto para Railway CI/CD:

1. Conecte seu repositório ao Railway
2. Configure variáveis de ambiente
3. Railway automaticamente:
   - Executa `npm ci && npm run build`
   - Executa `npm run start`
   - Expõe a porta via `process.env.PORT`

## 📄 Licença

MIT

---

**Versão**: 1.0.0 (Corrigida para Railway)  
**Data**: 2025-12-24  
**Status**: ✅ Pronto para Production
