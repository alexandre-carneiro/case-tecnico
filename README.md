# **Case Técnico – Processo Seletivo**
```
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
```
---------------------------------------------------------------------------------------------------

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

### **Configuração do Frontend**

1. Entre na pasta do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O frontend estará rodando em `http://localhost:3000`

**Nota:** O Vite está configurado com proxy para redirecionar requisições `/api` para `http://localhost:3001` (backend).

### **Primeiro Acesso**

Na primeira execução, você precisará criar um usuário. Para isso, você pode:
   - Usar a interface web (recomendado): acesse `http://localhost:3000/register` e crie um usuário admin
   - Ou usar a API diretamente:
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"senha123","name":"Admin","role":"admin"}'
   ```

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
│   │   └── migrations/   # Migrations do banco de dados
│   ├── env.example       # Template de variáveis de ambiente
│   ├── tsconfig.json     # Configuração TypeScript
│   └── package.json
├── frontend/             # Aplicação React
│   ├── src/
│   │   ├── components/   # Componentes (atoms, molecules, organisms)
│   │   ├── pages/        # Páginas da aplicação
│   │   ├── services/     # Serviços de API
│   │   ├── contexts/     # Contextos React (Auth)
│   │   ├── templates/    # Templates de layout
│   │   ├── theme/        # Configuração do tema Material-UI
│   │   ├── App.tsx       # Componente principal
│   │   └── main.tsx      # Ponto de entrada
│   ├── package.json
│   ├── vite.config.ts    # Configuração do Vite
│   └── tsconfig.json
└── README.md
```

### **Estrutura do Banco de Dados**

O projeto utiliza Prisma ORM com SQLite. Os modelos principais são:

- **User**: Usuários do sistema (estudantes e administradores)
  - Campos: `id`, `email`, `password`, `name`, `role` (student/admin)
  - Campos de auditoria: `createdAt`, `updatedAt`, `createdById`, `updatedById`
  - Relações: `createdBy`, `updatedBy` (self-referential), `createdEnvironments`, `updatedEnvironments`, `presences`
  
- **Environment**: Ambientes de ensino (salas de aula, laboratórios, salas de estudos)
  - Campos: `id`, `name`, `type` (sala_aula, laboratorio, sala_estudos), `capacity`
  - Campos de auditoria: `createdAt`, `updatedAt`, `createdById`, `updatedById`
  - Relações: `createdBy`, `updatedBy`, `presences`
  
- **Presence**: Registros de entrada e saída dos usuários nos ambientes
  - Campos: `id`, `userId`, `environmentId`, `entryTime`, `exitTime`, `createdAt`, `updatedAt`
  - Relações: `user`, `environment`
  - Índices: `userId`, `environmentId`, `entryTime`

### **Autenticação e Autorização**

A API utiliza JWT (JSON Web Tokens) para autenticação. Após o login, o token deve ser enviado no header `Authorization` com o formato:
```
Authorization: Bearer <token>
```

**Níveis de acesso:**
- **Público**: Apenas registro e login (`/api/auth/register`, `/api/auth/login`)
- **Autenticado**: Usuários logados podem acessar listagens e consultas
- **Admin**: Apenas administradores podem criar, editar e deletar estudantes e ambientes
- **Estudante**: Estudantes só podem ver suas próprias presenças (filtro automático aplicado)

### **Endpoints da API**

**Autenticação:**
- `POST /api/auth/register` - Registro de novo usuário
- `POST /api/auth/login` - Login e obtenção de token JWT

**Estudantes (Students):**
- `GET /api/students` - Lista todos os estudantes com informações de auditoria (autenticado)
- `GET /api/students/:id` - Busca estudante por ID com informações de auditoria (autenticado)
- `POST /api/students` - Cria novo estudante (apenas admin, registra quem criou)
- `PUT /api/students/:id` - Atualiza estudante (apenas admin, registra quem editou e atualiza `updatedAt`)
- `DELETE /api/students/:id` - Deleta estudante (apenas admin)

**Ambientes (Environments):**
- `GET /api/environments` - Lista todos os ambientes com informações de auditoria (autenticado)
- `GET /api/environments/:id` - Busca ambiente por ID com informações de auditoria (autenticado)
- `POST /api/environments` - Cria novo ambiente (apenas admin, registra quem criou)
- `PUT /api/environments/:id` - Atualiza ambiente (apenas admin, registra quem editou e atualiza `updatedAt`)
- `DELETE /api/environments/:id` - Deleta ambiente (apenas admin)

**Presenças (Presences):**
- `POST /api/presences/entrada` - Registra entrada em um ambiente (autenticado)
- `POST /api/presences/saida` - Registra saída de um ambiente (autenticado)
- `GET /api/presences` - Lista presenças (autenticado)
- `GET /api/presences/:id` - Busca presença por ID (autenticado)
- `GET /api/presences/ambiente/:environmentId` - Lista presenças por ambiente (autenticado)
- `GET /api/presences/user/:userId` - Lista presenças por usuário (autenticado)
- `GET /api/presences/estatisticas` - Estatísticas de ocupação dos ambientes (autenticado)

**Health Check:**
- `GET /api/health` - Verifica se a API está funcionando

### **Funcionalidades Implementadas**

**Backend:**
- ✅ CRUD completo de estudantes (apenas admins)
- ✅ CRUD completo de ambientes (apenas admins)
- ✅ Registro de entrada e saída de ambientes
- ✅ Sistema de autenticação JWT
- ✅ Campos de auditoria (createdBy, updatedBy, createdAt, updatedAt)
- ✅ Filtro automático de presenças por role (estudantes veem apenas suas próprias)
- ✅ Validação de capacidade de ambientes
- ✅ Prevenção de múltiplas presenças ativas
- ✅ Estatísticas de ocupação dos ambientes

**Frontend:**
- ✅ Páginas de Login e Registro
- ✅ Dashboard com estatísticas de ocupação
- ✅ Gerenciamento de Estudantes (CRUD)
- ✅ Gerenciamento de Ambientes (CRUD)
- ✅ Gerenciamento de Presenças (entrada/saída)
- ✅ Navegação responsiva com menu mobile
- ✅ Proteção de rotas baseada em autenticação
- ✅ Tratamento de erros e mensagens de sucesso

### **Regras de Negócio Implementadas**

1. **Auditoria de Dados:**
   - Todos os estudantes e ambientes registram quem criou (`createdBy`)
   - Atualizações registram quem editou (`updatedBy`) e quando (`updatedAt`)

2. **Sistema de Presenças:**
   - Um usuário não pode ter múltiplas presenças ativas simultaneamente
   - Um usuário não pode entrar no mesmo ambiente se já estiver presente
   - Um usuário deve registrar saída antes de entrar em outro ambiente
   - O sistema valida a capacidade do ambiente antes de permitir entrada
   - Estudantes só podem visualizar suas próprias presenças
   - Administradores podem visualizar todas as presenças

3. **Permissões e Acesso:**
   - Apenas administradores podem criar, editar e deletar estudantes
   - Apenas administradores podem criar, editar e deletar ambientes
   - Todos os usuários autenticados podem registrar entrada/saída
   - Rotas protegidas redirecionam para login se não autenticado

4. **Validações:**
   - Senhas devem ter no mínimo 6 caracteres
   - Emails devem ser únicos
   - Nomes devem ter no mínimo 2 caracteres
   - Capacidade de ambientes deve ser um número positivo
   - Tipos de ambiente: `sala_aula`, `laboratorio`, `sala_estudos`

### **Tecnologias Utilizadas**

**Backend:**
- Node.js + Express
- TypeScript
- Prisma ORM (SQLite)
- JWT para autenticação
- bcryptjs para hash de senhas
- Zod para validação

**Frontend:**
- React 18
- TypeScript
- Vite (build tool)
- Material-UI
- Styled Components
- React Router v6
- Axios
- Atomic Design (organização de componentes)

### **Comandos Úteis**

**Backend:**
- `npm run dev` - Inicia o servidor em modo desenvolvimento (com hot-reload)
- `npm run build` - Compila o TypeScript para JavaScript
- `npm run start` - Inicia o servidor em produção
- `npm run db:generate` - Gera o Prisma Client
- `npm run db:migrate` - Executa as migrations do banco
- `npm run db:reset` - Reseta o banco de dados (apaga e recria)
- `npm run db:studio` - Abre o Prisma Studio (interface visual do banco)

**Frontend:**
- `npm run dev` - Inicia o servidor de desenvolvimento (com hot-reload)
- `npm run build` - Compila o projeto para produção
- `npm run preview` - Visualiza a build de produção
- `npm run lint` - Executa o linter ESLint
