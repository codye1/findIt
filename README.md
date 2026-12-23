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

4. Застосуйте міграції та згенеруйте Prisma Client:

   ```bash
   npm run db:migrate
   npm run db:generate
   ```

5. Запустіть Next.js:

   ```bash
   npm run dev
   ```

Застосунок буде доступний на <http://localhost:3000>. PostgreSQL доступний на порту `5433`, щоб не конфліктувати з локально встановленою базою на `5432`. Зупинити PostgreSQL можна командою `docker compose down`; дані залишаються у Docker volume `postgres_data`.

## Оголошення й обліковий запис

- Перелік: `/ads`; перегляд оголошення: `/ads/[id]`.
- Пошук доступний усім на `/ads`; параметри зберігаються в URL (`q`, `type`, `category`, `city`, `from`, `to`). Кожне слово запиту має бути в назві або описі; категорія та населений пункт збігаються повністю. Регістр не враховується. Пошук запускається сам через 0,4 с після останньої зміни.
- Створення доступне після входу або реєстрації; власник може редагувати й видаляти лише свої оголошення.
- Реєстрація: `/sign-up`; вхід: `/sign-in`.
- Під час створення можна додати одне фото (JPEG, PNG або WebP, до 5 МБ). Фото зберігається в базі даних.

## Перевірки

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

GitHub Actions запускає `npm test` при кожному push.

Для перевірки стану міграцій:

```bash
npx prisma migrate status
```

## Структура

- `src/domain` — правила: валідація, власник оголошення, інтерфейс `AdRepository`.
- `src/data` — доступ до даних (Prisma) та автентифікація.
- `src/actions` — Server Actions.
- `src/components`, `src/app` — інтерфейс.

## Відмінності від діаграми класів

- `AdRepository.update` і `delete` приймають `ownerId`: умова власника є частиною самого запису в БД, тому чуже оголошення не зміниться навіть при помилці в перевірці вище.
- Валідатор — функція `validateAdInput`, а не клас `AdValidator` (KISS).
