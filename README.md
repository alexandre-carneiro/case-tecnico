# **Case Técnico – Processo Seletivo**

## **Problema**

Desenvolver uma aplicação web para **controlar o uso de espaços de ensino**, permitindo análise da taxa de ocupação.  
Um ambiente de ensino pode ser uma **sala de aula**, **laboratório** ou **sala de estudos**.  
A aplicação deve possibilitar o **cadastro de alunos**, que deverão **registrar presença ao entrar e sair do ambiente**.  
A especificidade do projeto (detalhes adicionais, regras de negócio) fica a critério do candidato.

***

## **Pré-requisitos**

*   **Não existe sistema atual na instituição** que forneça estrutura inicial.
*   **Back-end**: Java (Spring) **ou** Node.js.
*   **Front-end**: React **ou** Angular.
*   **Armazenamento**: Implementar **um mecanismo de persistência de dados** (tipo de banco ou tecnologia a critério do candidato).
*   **Funcionalidades obrigatórias**:
    *   CRUD para cadastro de alunos.
    *   Registro de entrada e saída dos ambientes de ensino.
*   **API**:
    *   Deve existir uma API para comunicação entre front-end e back-end.
    *   **A API deve implementar autenticação via token e garantir autorização adequada para que apenas usuários autenticados possam acessar e executar operações permitidas.**

***

## **Critérios de Avaliação**

*   Organização e clareza do código.
*   Uso de boas práticas (estrutura, padrões, segurança).
*   Documentação mínima para execução do projeto.
*   Qualidade da solução proposta (funcionalidade, usabilidade).
*   Criatividade na definição das regras de negócio.

***

## **Como Participar**

1.  **Faça um fork deste repositório.**
2.  Desenvolva sua solução no repositório criado pelo fork.
3.  Certifique-se de que o repositório esteja **público**.
4.  O **último commit** deve ser realizado até **24/11/2025 às 08:00**.
5.  Envie a URL do seu repositório para o e-mail ana.neneve@pucpr.br até o mesmo prazo do commit.

---------------------------------------------------------------------------------------------------

## **Instruções de Execução**

### **Pré-requisitos do Sistema**

- Node.js (versão 22 ou superior)
- npm ou yarn

### **Configuração do Backend**

1. Entre na pasta do backend:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
   - Copie o arquivo `env.example` para `.env`:
   ```bash
   cp env.example .env
   ```
   - Edite o arquivo `.env` e configure:
     - `JWT_SECRET`: Gere uma string aleatória segura (ex: use `openssl rand -base64 32`)
     - `PORT`: Porta do servidor (padrão: 3001)
     - `DATABASE_URL`: URL do banco de dados (SQLite por padrão)

4. Configure o banco de dados:
```bash
npm run db:generate
npm run db:migrate
```

5. Inicie o servidor:
```bash
npm run dev
```

O servidor estará rodando em `http://localhost:3001`
```

### **Primeiro Acesso**

Na primeira execução, você precisará criar um usuário. Para isso, você pode:
   - Usar a API diretamente para criar um usuário admin:
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"senha123","name":"Admin","role":"admin"}'
   ```
   - Ou criar um usuário comum pela interface

### **Estrutura do Projeto**

```
case-tecnico/
├── backend/              # API Node.js/Express
│   ├── src/
│   │   ├── controllers/  # Controladores das rotas
│   │   ├── middleware/   # Middlewares (auth, error handling)
│   │   ├── routes/       # Definição das rotas
│   │   ├── config/       # Configurações (database)
│   │   └── server.ts     # Arquivo principal do servidor
│   ├── prisma/           # Schema do Prisma ORM
│   ├── env.example       # Template de variáveis de ambiente
│   ├── tsconfig.json     # Configuração TypeScript
│   └── package.json
└── README.md
```

### **Estrutura do Banco de Dados**

O projeto utiliza Prisma ORM com SQLite. Os modelos principais são:

- **User**: Usuários do sistema (estudantes e administradores)
  - Campos: `id`, `email`, `password`, `name`, `role` (student/admin)
  
- **Environment**: Ambientes de ensino (salas de aula, laboratórios, salas de estudos)
  - Campos: `id`, `name`, `type`, `capacity`
  
- **Presence**: Registros de entrada e saída dos usuários nos ambientes
  - Campos: `id`, `userId`, `environmentId`, `entryTime`, `exitTime`

### **Autenticação e Autorização**

A API utiliza JWT (JSON Web Tokens) para autenticação. Após o login, o token deve ser enviado no header `Authorization` com o formato:
```
Authorization: Bearer <token>
```

**Níveis de acesso:**
- **Público**: Apenas registro e login (`/api/auth/register`, `/api/auth/login`)
- **Autenticado**: Usuários logados podem acessar listagens e consultas
- **Admin**: Apenas administradores podem criar, editar e deletar estudantes e ambientes

### **Endpoints da API**

**Autenticação:**
- `POST /api/auth/register` - Registro de novo usuário
- `POST /api/auth/login` - Login e obtenção de token JWT

**Estudantes (Students):**
- `GET /api/alunos` - Lista todos os estudantes (autenticado)
- `GET /api/alunos/:id` - Busca estudante por ID (autenticado)
- `POST /api/alunos` - Cria novo estudante (apenas admin)
- `PUT /api/alunos/:id` - Atualiza estudante (apenas admin)
- `DELETE /api/alunos/:id` - Deleta estudante (apenas admin)

**Ambientes (Environments):**
- `GET /api/ambientes` - Lista todos os ambientes (autenticado)
- `GET /api/ambientes/:id` - Busca ambiente por ID (autenticado)
- `POST /api/ambientes` - Cria novo ambiente (apenas admin)
- `PUT /api/ambientes/:id` - Atualiza ambiente (apenas admin)
- `DELETE /api/ambientes/:id` - Deleta ambiente (apenas admin)

**Presenças (Presences):**
- `POST /api/presences/entrada` - Registra entrada em um ambiente (autenticado)
- `POST /api/presences/saida` - Registra saída de um ambiente (autenticado)
- `GET /api/presences` - Lista todas as presenças (autenticado)
- `GET /api/presences/:id` - Busca presença por ID (autenticado)
- `GET /api/presences/ambiente/:environmentId` - Lista presenças por ambiente (autenticado)
- `GET /api/presences/user/:userId` - Lista presenças por usuário (autenticado)
- `GET /api/presences/estatisticas` - Estatísticas de ocupação dos ambientes (autenticado)

**Health Check:**
- `GET /api/health` - Verifica se a API está funcionando

### **Tecnologias Utilizadas**

**Backend:**
- Node.js + Express
- TypeScript
- Prisma ORM (SQLite)
- JWT para autenticação
- bcryptjs para hash de senhas
- Zod para validação

### **Comandos Úteis**

**Backend:**
- `npm run dev` - Inicia o servidor em modo desenvolvimento (com hot-reload)
- `npm run build` - Compila o TypeScript para JavaScript
- `npm run start` - Inicia o servidor em produção
- `npm run db:generate` - Gera o Prisma Client
- `npm run db:migrate` - Executa as migrations do banco
- `npm run db:studio` - Abre o Prisma Studio (interface visual do banco)
