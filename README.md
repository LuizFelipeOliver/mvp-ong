# MVP ONG — Gestão de Doadores e Doações

MVP desenvolvido para o **Projeto Integrador Extensionista II (ADS)** para gestão de doadores, catálogo de itens, campanhas e registro de doações com múltiplos itens.

## Tecnologias e Arquitetura

- **Backend (`server/`):** Node.js, Express 5, `mysql2`, `jsonwebtoken` e `bcryptjs`, estruturado em camadas (`routes` → `controllers` → `services` → `repositories`).
- **Frontend (`src/`):** Vite+ com Vanilla JavaScript modular (`api`, `state`, `views`, `styles`), comunicando-se com a API via proxy `/api` em `vite.config.ts`.
- **Banco de Dados (`database/`):** MySQL 8+ (`schema.sql` e `seed.sql`).

## Requisitos

- Node.js 20+ e npm 10+
- MySQL 8+ (local ou via Docker/Podman)

## Como rodar o projeto

```sh
git clone https://github.com/LuizFelipeOliver/mvp-ong.git && cd mvp-ong
npm install
```

1. **Crie o banco e popule os dados iniciais no MySQL:**

```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

> Alternativa rápida com Podman/Docker caso não tenha MySQL instalado localmente:
>
> ```sh
> podman run -d --name mvp-ong-mysql -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 docker.io/library/mysql:8.4
> podman exec -i mvp-ong-mysql mysql -uroot -proot < database/schema.sql
> podman exec -i mvp-ong-mysql mysql -uroot -proot < database/seed.sql
> ```

2. **Configure as variáveis de ambiente:**

Copie `.env.example` para `.env` e preencha `DB_PASSWORD` e `JWT_SECRET` (e ajuste `DB_HOST`, `DB_PORT`, `DB_USER` se necessário):

```sh
cp .env.example .env
```

No Windows PowerShell: `Copy-Item .env.example .env`.

3. **Inicie os servidores (em dois terminais):**

```sh
# Terminal 1 (API na porta 3001)
npm run api
```

```sh
# Terminal 2 (Frontend na porta 5173)
npm run dev
```

4. Abra **http://localhost:5173** no navegador.

## Usuário de demonstração

| Campo  | Valor                |
| ------ | -------------------- |
| E-mail | `voluntario@ong.org` |
| Senha  | `ong123456`          |

## Endpoints da API

### Públicos

- `GET /api/health` — status da API e data/hora atual
- `POST /api/auth/login` — autenticação e emissão de JWT

### Protegidos (`Authorization: Bearer <token>` — retornam `401` sem token válido)

- `GET /api/auth/me` — dados do usuário autenticado
- `GET / POST / PUT / DELETE /api/doadores` — CRUD de doadores (com busca via `?q=`)
- `GET / POST /api/categorias` — categorias de itens
- `GET / POST /api/itens` — itens do catálogo e controle de estoque
- `GET / POST /api/campanhas` — campanhas de arrecadação
- `GET / POST /api/doacoes`, `PATCH /api/doacoes/:id/status`, `DELETE /api/doacoes/:id` — registro de doações com múltiplos itens, atualização transacional de status e estoque

## Verificações

```sh
npm test
npx vp check
npm run build
```

> O arquivo `.env` está no `.gitignore` e não é versionado; apenas `.env.example` é publicado no repositório.
