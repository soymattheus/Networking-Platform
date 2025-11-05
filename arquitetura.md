# Documento de Arquitetura — Plataforma de Gestão para Grupos de Networking

## Visão Geral
Uma plataforma web para gerenciar membros, comunicações, geração de negócios e acompanhamento de performance para grupos de networking. A solução é uma aplicação fullstack (Next.js + Node.js) usando SQLite para armazenamento leve e portável.

### Requisitos cobertos
- Fluxo de admissão: formulário público, área administrativa para aprovar/recusar intenções, criação de convites com token e formulário de cadastro protegido.
- Dashboard de performance (Módulo opcional B): indicadores simples (membros ativos, indicações no mês, "obrigados" no mês).

---

## Diagrama de Arquitetura (Mermaid)

```mermaid
flowchart LR
  A[Usuário - Browser] -->|HTTP(S)| B[Next.js Frontend]
  B -->|API REST| C[Backend - Next.js API Routes]
  C --> D[SQLite DB]
  C --> E[Serviço de E-mail (simulado)]
  subgraph Infra
    D
    E
  end
```

---

## Modelo de Dados (SQLite)
**Justificativa:** SQLite foi escolhida por ser leve, de fácil configuração para testes locais e suficiente para o escopo do desafio.

Tabelas principais:

- `intentions`
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `name` TEXT NOT NULL
  - `email` TEXT NOT NULL
  - `company` TEXT
  - `role` TEXT
  - `message` TEXT
  - `status` TEXT DEFAULT 'pending' -- 'pending' | 'approved' | 'rejected'
  - `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP

- `invites`
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `intention_id` INTEGER REFERENCES intentions(id)
  - `token` TEXT UNIQUE
  - `used` INTEGER DEFAULT 0
  - `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP

- `members`
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `name` TEXT
  - `email` TEXT UNIQUE
  - `company` TEXT
  - `role` TEXT
  - `joined_at` DATETIME DEFAULT CURRENT_TIMESTAMP
  - `active` INTEGER DEFAULT 1

- `indications` (esqueleto para dashboard)
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `from_member_id` INTEGER
  - `to_member_id` INTEGER
  - `status` TEXT
  - `created_at` DATETIME

- `thanks`
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `from_member_id` INTEGER
  - `to_member_id` INTEGER
  - `description` TEXT
  - `created_at` DATETIME

Relações: `intentions` -> `invites` -> `members`.

---

## Estrutura de Componentes (Frontend - Next.js)

Sugestão de pastas:

```
/components
  /forms
    IntentionForm.jsx
    MemberRegisterForm.jsx
  /ui
    Button.jsx
    Input.jsx
/pages
  index.jsx            # Página pública com IntentionForm
  /admin/index.jsx      # Área administrativa (lista de intenções)
  /invite/[token].jsx   # Página de cadastro via token
  /dashboard.jsx        # Dashboard privado (módulo B)
/pages/api
  /intentions.js
  /admin.js
  /invite.js
/lib
  db.js                 # wrapper sqlite
  auth.js               # helpers de proteção simples
/styles
  globals.css
```

**Estado global:** usar React Context para dados do usuário/tema se necessário. Para o escopo do desafio, o uso de `useState` + chamadas diretas à API é suficiente.

**Componentização:** separar componentes puros (`Input`, `Button`) e componentes de formulário com validação mínima.

---

## Definição da API (REST)

### 1) Submeter Intenção
`POST /api/intentions`
**Request**
```json
{ "name": "João Silva", "email": "joao@example.com", "company": "ACME", "role": "CEO", "message": "Quero participar" }
```
**Response** 201
```json
{ "id": 12, "status": "pending" }
```

### 2) Listar Intenções (Admin)
`GET /api/admin/intentions` (protegido por `ADMIN_SECRET`)
**Response** 200
```json
[ { "id":1, "name":"...", "email":"...", "status":"pending" } ]
```

### 3) Aprovar/Recusar Intenção (Admin)
`POST /api/admin/intentions/:id/decision`
**Request**
```json
{ "decision": "approve" }
```
**Behavior:** Ao aprovar, gera um `invite` com token único e retorna link de convite (simulado). Ao recusar, atualiza status para `rejected`.

### 4) Verificar token de convite
`GET /api/invite/:token`
**Response** 200
```json
{ "valid": true, "intention_id": 12 }
```

### 5) Completar cadastro via token
`POST /api/invite/:token/register`
**Request**
```json
{ "name": "João Silva", "email": "joao@x.com", "company": "ACME", "role":"CEO" }
```
**Behavior:** Cria `member`, marca `invite.used = 1`.

### 6) Dashboard (Privado)
`GET /api/dashboard/summary` (protegido)
**Response**
```json
{ "members_active": 42, "indications_month": 5, "thanks_month": 2 }
```

---

## Considerações de Segurança & Deploy
- Proteja rotas administrativas com variável de ambiente `ADMIN_SECRET` via cabeçalho `x-admin-secret`.
- Nunca comitar `.env` com segredos.
- Para produção: migrar de SQLite para PostgreSQL e usar autenticação real (JWT / NextAuth).

---

## Como rodar localmente (resumo)
1. `npm install`
2. Criar `.env` com `ADMIN_SECRET=algo` e `DATABASE_URL=file:./dev.db`
3. `npm run dev`

---

## Próximos passos / melhorias
- Implementar autenticação real e roles.
- Enviar e-mails reais (SMTP / SendGrid).
- Mover para PostgreSQL para ambiente cloud.
- Implementar testes end-to-end (Cypress).

---

