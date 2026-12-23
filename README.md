# FindIt

Вебсистема оголошень про загублені та знайдені речі. Вимоги описані в [SRS](requirements/SRS_v1.md), діаграми — у [docs/](docs/).

## Передумови

- Node.js 20.9 або новіший
- npm
- Docker з Docker Compose

## Локальний запуск

1. Встановіть залежності:

   ```bash
   npm install
   ```

2. Створіть `.env` на основі прикладу та замініть локальні значення-заглушки:

   ```powershell
   Copy-Item .env.example .env
   ```

   У Bash або macOS/Linux використайте `cp .env.example .env`.

3. Запустіть PostgreSQL:

   ```bash
   docker compose up -d db
   ```

4. Створіть і застосуйте міграції, а також згенеруйте Prisma Client:

   ```bash
   npm run db:migrate -- --name initial_schema
   npm run db:generate
   ```

5. Запустіть Next.js:

   ```bash
   npm run dev
   ```

Застосунок буде доступний на <http://localhost:3000>. PostgreSQL доступний на порту `5433`, щоб не конфліктувати з локально встановленою базою на `5432`. Зупинити PostgreSQL можна командою `docker compose down`; дані залишаються у Docker volume `postgres_data`.

## Перевірки

```bash
npm run lint
npm run build
```

Для перевірки стану міграцій:

```bash
npx prisma migrate status
```
