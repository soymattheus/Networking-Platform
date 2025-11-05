# Plataforma de Gestão para Grupos de Networking

## 🚀 Visão Geral
Este projeto é uma plataforma web fullstack desenvolvida em **Next.js (React)** com backend em **Node.js** e banco de dados **SQLite**. Ela foi criada para digitalizar a gestão de grupos de networking, substituindo planilhas por um sistema centralizado e eficiente.

A aplicação cobre o **fluxo de admissão de novos membros** e um **Dashboard de Performance** com indicadores básicos.

---

## 📦 Tecnologias Utilizadas
- **Frontend / Backend:** [Next.js 16.0.1](https://nextjs.org/)
- **Banco de Dados:** SQLite3
- **Bibliotecas:** React, nanoid
- **Testes:** Jest e React Testing Library
- **Estilo:** Tailwind

---

## 🧰 Pré-requisitos
Certifique-se de ter instalado em sua máquina:
- [Node.js](https://nodejs.org/) (v18 ou superior)
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)

---

## ⚙️ Instalação
1. Clone o repositório ou extraia o arquivo ZIP:
   ```bash
   git clone https://github.com/soymattheus/Networking-Platform.git
   cd Networking-Platform
   ```
   ou
   ```bash
   unzip Networking-Platform.zip
   cd Networking-Platform
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Crie o arquivo `.env.local` na raiz do projeto com as variáveis de ambiente:
   ```bash
   ADMIN_SECRET=seu_segredo_aqui
   NEXT_PUBLIC_ADMIN_SECRET=seu_segredo_aqui
   DATABASE_URL=./dev.db
   ```

---

## ▶️ Execução
### Ambiente de Desenvolvimento
Para iniciar o servidor local:
```bash
npm run dev
```
O projeto será executado em [http://localhost:3000](http://localhost:3000)

### Ambiente de Produção
Para gerar e iniciar o build de produção:
```bash
npm run build
npm start
```

---

## 🌐 Rotas Principais
| Página | Caminho | Descrição |
|:-------|:---------|:-----------|
| 🏠 Página Pública | `/` | Formulário de intenção de participação |
| 🔐 Área Administrativa | `/admin` | Aprovação e rejeição de intenções |
| 📩 Página de Convite | `/invite/[token]` | Cadastro completo via token de convite |
| 📊 Dashboard | `/dashboard` | Indicadores de desempenho (módulo B) |

---

## 📡 Endpoints Principais
| Método | Endpoint | Descrição |
|:-------|:----------|:-----------|
| `POST` | `/api/intentions` | Submete uma intenção de participação |
| `GET` | `/api/admin/intentions` | Lista todas as intenções (admin) |
| `POST` | `/api/admin/intentions/:id/decision` | Aprova ou recusa uma intenção |
| `GET` | `/api/invite/:token` | Verifica a validade do token de convite |
| `POST` | `/api/invite/:token/register` | Completa o cadastro do membro |
| `GET` | `/api/dashboard/summary` | Retorna estatísticas para o dashboard |

---

## 🧪 Testes
O projeto usa Jest e Testing Library. Para executar os testes:
```bash
npm run test
```

Você pode adicionar mais testes em `__tests__/` conforme desejar.

---

## 🔒 Segurança
- Rotas administrativas e dashboard são protegidas por `ADMIN_SECRET`.
- Nunca comite `.env.local` no repositório.
- Para ambiente de produção, recomenda-se migrar para **PostgreSQL** e adicionar autenticação real (JWT ou NextAuth).

---

## 💡 Melhorias Futuras
- Implementar autenticação real (NextAuth ou JWT)
- Envio de e-mails reais via SendGrid/SMTP
- Mover banco de dados para PostgreSQL
- Adicionar testes de integração e e2e (Cypress)

---

## 👨‍💻 Autor
**Matgeus Tavares**
