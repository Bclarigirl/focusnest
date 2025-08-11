# FocusNest Server

TypeScript + Express + Prisma API for FocusNest.

## Endpoints

- `GET /health` – health check
- `GET /items` – list items
- `POST /items` – create item `{ text, category? }`
- `PATCH /items/:id` – update item (any subset of `{ text, category, done, break }`)
- `DELETE /items/:id` – delete item
- `GET /export` – export all items as JSON

CORS is enabled for `http://localhost:5173` by default.

## Dev (first run)

```bash
# inside /server
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run dev
```

## Switching to Postgres

1. Set `DATABASE_URL` in `.env` to your Postgres URL  
2. Update `datasource db { provider = "postgresql" }` in `prisma/schema.prisma`  
3. Run:
```bash
npx prisma migrate dev --name switch-to-postgres
```