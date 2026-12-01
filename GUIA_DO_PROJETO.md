# Guia Completo do Projeto — Sistema de Gestão de Eventos

Este documento explica **toda a estrutura do projeto**, como cada requisito da atividade foi atendido e o **passo a passo completo para rodar tudo dentro do Visual Studio Code (VS Code)**.

---

## 1. Stack Escolhida

- **Front-end:** Angular (versão 19, componentes standalone, sem bibliotecas externas pesadas)
- **Back-end:** Node.js com Express e Mongoose
- **Banco de Dados:** MongoDB Atlas (em nuvem, já configurado no seu `Cluster0`)

---

## 2. Como cada requisito da atividade foi atendido

### 1) Perfis sem validação (telas separadas por papel)
Conforme orientação da atividade (*"CONSTRUIR TELAS DIFERENTES PARA CADA 'PAPEL' DE USUÁRIO, SEM VALIDAÇÃO"*):
- No menu superior existem duas telas separadas:
  - **Participante (`/participante`)**: catálogo, busca, detalhes, inscrição, cancelamento e "Minhas Inscrições".
  - **Organizador (`/organizador`)**: criação, edição, exclusão de eventos e visualização de inscritos.
- Não existe tela de login com senha ou JWT. Apenas uma barra simples para informar nome/e-mail do participante (ou nome do organizador), salva automaticamente no navegador (`localStorage`).

### 2) Gestão de Eventos (CRUD) — Tela do Organizador
- **Criar evento** com: título, descrição, data/hora, local (ou "Online"), categoria, número de vagas e URL de imagem opcional.
- **Editar e excluir eventos** permitidos **apenas enquanto o evento ainda não ocorreu** (status `Futuro`). A regra é validada tanto no Front-end (botões desabilitados) quanto no Back-end (retorna erro HTTP 400 se tentar editar/excluir evento `Ocorrendo` ou `Finalizado`).
- **Listar seus próprios eventos** com status calculado automaticamente:
  - **Futuro**: data/hora ainda não chegou.
  - **Ocorrendo**: entre a data/hora de início e 2 horas após o início.
  - **Finalizado**: após 2 horas do horário de início.

### 3) Catálogo e Busca — Tela do Participante
- Lista todos os eventos disponíveis em cards com imagem opcional, categoria, status, data/hora, local e vagas disponíveis.
- **Filtrar por categoria** (dropdown).
- **Pesquisar por texto** (busca por título, descrição ou local).
- **Ordenar por data** (mais próximos primeiro ou mais distantes primeiro).
- **Ver detalhes do evento** (abre modal com descrição completa, organizador, local, vagas e botão de inscrição).

### 4) Inscrição em Eventos
- **Participante:**
  - Inscrever-se em um evento **respeitando o limite de vagas** (o back-end bloqueia novas inscrições quando as vagas acabam e impede inscrição duplicada do mesmo e-mail).
  - **Cancelar inscrição** tanto no catálogo/detalhes quanto na aba **Minhas Inscrições**.
  - **Ver "Minhas Inscrições"** em aba dedicada.
- **Organizador:**
  - **Ver lista de inscritos por evento** clicando no botão **Inscritos (X)** na tabela de eventos.

---

## 3. Estrutura de Pastas e Explicação dos Arquivos

```text
atividade-final-fullstack/
├── backend/
│   ├── models/
│   │   ├── Evento.js         -> Schema do evento no MongoDB + cálculo de status (futuro/ocorrendo/finalizado)
│   │   └── Inscricao.js      -> Schema da inscrição no MongoDB (com índice único eventoId + e-mail)
│   ├── routes/
│   │   ├── eventos.js        -> Rotas REST de eventos (GET, POST, PUT, DELETE e GET /:id/inscritos)
│   │   └── inscricoes.js     -> Rotas REST de inscrições (GET minhas inscrições, POST inscrever, DELETE cancelar)
│   ├── .env                  -> String de conexão com seu MongoDB Atlas e porta 3000 (não sobe para o GitHub)
│   ├── .env.example          -> Modelo do arquivo .env para referência
│   ├── package.json          -> Dependências do Node.js (express, mongoose, cors, dotenv)
│   └── server.js             -> Arquivo principal que conecta no MongoDB e inicia a API na porta 3000
│
├── frontend/
│   └── src/
│       ├── styles.css        -> Estilos globais limpos e responsivos
│       └── app/
│           ├── app.config.ts -> Configuração do Angular (rotas e HttpClient)
│           ├── app.routes.ts -> Rotas /participante e /organizador
│           ├── app.component.* -> Barra de navegação superior entre Participante e Organizador
│           ├── models/
│           │   └── evento.model.ts -> Interfaces TypeScript (Evento, Inscricao, CATEGORIAS)
│           ├── services/
│           │   └── api.service.ts  -> Comunicação HTTP com a API Node.js (http://localhost:3000/api)
│           └── pages/
│               ├── participante/   -> Tela do Participante (Catálogo, Filtros, Detalhes, Minhas Inscrições)
│               └── organizador/    -> Tela do Organizador (CRUD de Eventos + Lista de Inscritos)
│
├── .gitignore                -> Ignora node_modules, dist e backend/.env
└── GUIA_DO_PROJETO.md        -> Este guia
```

---

## 4. Banco de Dados (MongoDB Atlas)

A conexão já foi configurada automaticamente no seu **MongoDB Atlas (`Cluster0`)**:
- **Banco de dados:** `eventos_db` (criado automaticamente ao salvar o primeiro evento)
- **Usuário criado no Atlas:** `eventos_app`
- **Acesso de rede (IP Access List):** `0.0.0.0/0` (ativo)
- **Arquivo de configuração:** `backend/.env`

---

## 5. Como Rodar o Projeto no Visual Studio Code (Passo a Passo)

Você precisará rodar **2 terminais ao mesmo tempo** no VS Code: um para o **Back-end** e outro para o **Front-end**.

### Passo 1 — Abrir o projeto no VS Code
1. Abra o **Visual Studio Code**.
2. Clique em **File → Open Folder...** (Arquivo → Abrir Pasta).
3. Selecione a pasta:
   `c:\Users\alesi\OneDrive\Documentos\atividade-final-fullstack`

### Passo 2 — Abrir o Terminal integrado e iniciar o Back-end
1. No VS Code, abra o terminal pressionando **`Ctrl + '`** (ou pelo menu **Terminal → New Terminal**).
2. Digite os comandos abaixo no primeiro terminal:
   ```powershell
   cd backend
   npm start
   ```
3. Você deverá ver no terminal:
   ```text
   Conectado ao MongoDB Atlas com sucesso!
   Servidor rodando em http://localhost:3000
   ```
   *(Deixe esse terminal aberto rodando!)*

### Passo 3 — Abrir um segundo Terminal e iniciar o Front-end (Angular)
1. Clique no botão **`+`** no canto superior direito do painel do Terminal do VS Code para abrir um **segundo terminal**.
2. Digite os comandos abaixo:
   ```powershell
   cd frontend
   npm start
   ```
3. Aguarde alguns segundos até aparecer:
   ```text
   Local:   http://localhost:4200/
   ```

### Passo 4 — Acessar no navegador
1. Abra o navegador e acesse: **http://localhost:4200**
2. Teste o fluxo completo:
   - Clique em **Organizador** no menu superior e crie um ou mais eventos (ex.: um evento futuro com 2 vagas).
   - Clique em **Participante**, teste a busca por texto, o filtro por categoria, a ordenação por data e clique em **Ver Detalhes**.
   - Clique em **Inscrever-se**, veja o evento aparecer em **Minhas Inscrições** e teste o botão **Cancelar Inscrição**.
   - Volte em **Organizador** e clique em **Inscritos** para ver a lista de participantes inscritos no evento.

> **Dica:** Se você baixar o projeto em outro computador no futuro, lembre-se de rodar `npm install` dentro da pasta `backend` e `npm install` dentro da pasta `frontend`, e recriar o arquivo `backend/.env` seguindo o modelo `backend/.env.example`.

---

## 6. Como Enviar para o GitHub (para entrega no Canva)

No terminal do VS Code, na pasta raiz do projeto:

```powershell
git init
git add .
git commit -m "Atividade final fullstack - Gestao de Eventos"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

*(O arquivo `backend/.env` está listado no `.gitignore` para proteger a senha do seu banco de dados ao publicar no GitHub.)*
