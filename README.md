# VidaPlus — Plataforma de Doação de Sangue

Projeto acadêmico de Modelagem e Projeto de Sistemas (MPS).
**Frontend:** React + Vite (JavaScript) · **Backend:** Node.js + Express · **Banco:** PostgreSQL · **Arquitetura:** MVC nas duas pontas.

```
vidaplus/
├── src/                      FRONTEND (navegador)
│   ├── view/                 V — telas React, componentes e CSS
│   ├── controller/           fachadas dos controllers: cada método chama a API REST
│   └── api/cliente.js        fetch + JWT
└── server/                   BACKEND (Node.js)
    ├── src/
    │   ├── routes/api.js     rotas REST  (URL -> método do controller)
    │   ├── middleware/       autenticação JWT e papéis (Doador/Gestor)
    │   ├── controller/       C — regras de cada caso de uso (UC01–UC12)
    │   ├── model/            M — entidades, regras (RN), eventos e repositórios SQL
    │   └── config/db.js      conexão com o PostgreSQL
    └── db/
        ├── schema.sql        tabelas (espelham o diagrama de classes)
        ├── setup.js          cria as tabelas e carrega os dados de demonstração
        └── teste-api.js      testa os 12 casos de uso pela API
```

## 1. Pré-requisitos

- **Node.js 20.19 ou superior** (`node -v`)
- **PostgreSQL 16 ou 17** — escolha UMA opção:
  - **Opção A (instalador):** baixe em postgresql.org/download/windows, instale com a senha `postgres` para o usuário `postgres` e porta `5432`. Depois, no pgAdmin (ou no SQL Shell), crie o banco:
    ```sql
    CREATE DATABASE vidaplus;
    ```
  - **Opção B (Docker):** dentro da pasta `server`, rode `docker compose up -d` (o banco `vidaplus` já é criado).

## 2. Configurar e preparar o banco (só na primeira vez)

No CMD, dentro da pasta `vidaplus`:

```cmd
cd server
copy .env.example .env
npm install
npm run db:setup
```

Se a sua senha do PostgreSQL não for `postgres`, edite `server\.env` na linha `DATABASE_URL` antes do `db:setup`.
O `db:setup` **apaga e recria** as tabelas com os dados de demonstração — use-o também para "zerar" o sistema.

## 3. Rodar (dois terminais)

**Terminal 1 — backend:**
```cmd
cd server
npm run dev
```
Deve aparecer `API do VidaPlus em http://localhost:3001/api`. Teste em http://localhost:3001/api/saude

**Terminal 2 — frontend** (na pasta `vidaplus`):
```cmd
npm install
npm run dev
```
Abra **http://localhost:5173**. O Vite encaminha as chamadas `/api` para o backend.

## 4. Contas de teste (senha `123456`)

| Tipo de acesso | E-mail |
|---|---|
| Doador | lucas@vidaplus.com (O-, Manaus) · mariana@vidaplus.com (A-, Manaus) |
| Gestor | central@hemocentro.com (Hemocentro Central de Manaus) |

## 5. Testar a API

Com o backend rodando: `cd server` e `npm run test:api` (27 verificações cobrindo UC01–UC12).

## 6. Versão única (produção)

```cmd
npm run build
cd server
npm start
```
O backend passa a servir também o site em http://localhost:3001.

## 7. Abrir no celular (mesma rede Wi-Fi do PC)

Com a API rodando (`npm run api`), no segundo terminal use:
```cmd
npm run dev:celular
```
O Vite mostra um endereço "Network", por exemplo `http://192.168.0.15:5173`. Digite esse endereço no navegador do celular (o celular precisa estar no mesmo Wi-Fi). Se não abrir, libere o Node.js no Firewall do Windows quando ele perguntar (redes privadas).

## 8. Subir para o GitHub

Crie um repositório vazio em https://github.com/new (ex.: `vidaplus`, sem README). Depois, no CMD, na pasta do projeto:
```cmd
git init
git add .
git commit -m "VidaPlus: frontend React + backend Express/PostgreSQL (MVC)"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/vidaplus.git
git push -u origin main
```
O `.gitignore` já deixa de fora `node_modules`, `dist` e o `server/.env` (que tem a senha do banco).

## 9. Colocar no ar (Render, gratuito)

O arquivo `render.yaml` já descreve tudo: o banco PostgreSQL e o site.
1. Entre em https://render.com com a sua conta do GitHub.
2. **New > Blueprint**, escolha o repositório `vidaplus` e clique em **Apply**.
3. Espere o build (uns 3 a 5 minutos). Na primeira vez o servidor cria as tabelas e os dados de demonstração sozinho (`db/setup.js --se-vazio`); nos deploys seguintes os dados são mantidos.
4. O site fica em `https://vidaplus-XXXX.onrender.com` (o endereço aparece no painel). Teste `/api/saude`.

Cuidados do plano gratuito:
- O site "dorme" após 15 minutos sem acesso; o primeiro acesso depois disso demora cerca de 1 minuto. **Abra o site uns minutos antes da apresentação.**
- O banco gratuito do Render expira depois de um tempo (veja o aviso no painel). Alternativa sem prazo: crie um banco grátis no https://neon.tech, copie a connection string para a variável `DATABASE_URL` do serviço no Render e crie a variável `DATABASE_SSL=true`.
- Cada `git push` na branch main faz um novo deploy automático.

## 10. Instalar no celular como app (PWA)

Com o site no ar (endereço https do Render), abra no celular:
- **Android (Chrome):** menu ⋮ > **Adicionar à tela inicial** / **Instalar app**.
- **iPhone (Safari):** botão Compartilhar > **Adicionar à Tela de Início**.

O VidaPlus ganha ícone próprio e abre em tela cheia, sem a barra do navegador. Os dados continuam vindo da API (precisa de internet).

## Principais rotas REST

| Método e rota | Controller.método | UC |
|---|---|---|
| POST /api/auth/cadastro · POST /api/auth/login · PUT /api/usuarios/eu | AuthController.cadastrar / login / atualizarPerfil | UC01 |
| POST /api/triagem | TriagemController.avaliar (nada é salvo) | UC02 |
| GET /api/compatibilidade/:tipo | CompatibilidadeController.consultar | UC03 |
| GET /api/campanhas · GET /api/campanhas/:id | CampanhaController.listarFeed / detalhar | UC04 |
| POST /api/campanhas | CampanhaController.publicar (+ evento para notificações) | UC05, UC08 |
| GET /api/hemocentros?lat=&lng= | HemocentroController.listar | UC06 |
| GET/POST /api/diario | DiarioController | UC07 |
| GET /api/notificacoes · PATCH /api/notificacoes/:id/lida | NotificacaoController | UC08 |
| GET /api/faq?termo= | FaqController.listarPorCategoria | UC09 |
| PATCH /api/campanhas/:id/encerrar | CampanhaController.encerrar | UC10 |
| POST /api/agendamentos · PATCH /api/agendamentos/:id/confirmar | AgendamentoController | UC11 |
| GET /api/impacto/... | ImpactoController | UC12 |

## Problemas comuns

- **"Não foi possível conectar ao PostgreSQL"**: o serviço não está rodando ou a senha no `server\.env` está errada.
- **"database vidaplus does not exist"**: crie o banco (`CREATE DATABASE vidaplus;`) e rode `npm run db:setup`.
- **Tela mostra "Não foi possível falar com o servidor"**: o terminal do backend (`npm run dev` em `server`) não está aberto.
