# README проєкту

## Тема

«Інформаційна система управління малим бізнесом з урахуванням динаміки замовлень та ресурсів».

## Призначення

Система автоматизує типовий цикл малого бізнесу: облік клієнтів, створення замовлення, перевірка доступності ресурсів, резервування, виконання, списання ресурсів, облік оплат і формування звітів.

## Технології

- Frontend: React, Vite, CSS, lucide-react.
- Backend: Node.js, Express.
- ORM: Prisma.
- Database: PostgreSQL, окремий сервер бази даних.
- API: REST API.
- Authentication: JWT.

## Структура

- `client` — клієнтська частина React.
- `server` — серверна частина Express.
- `server/prisma/schema.prisma` — Prisma-модель бази даних.
- `server/prisma/seed.js` — seed-файл із тестовими даними.
- `database` — SQL-довідка та приклади запитів для PostgreSQL.
- `docs` — документація, опис API, матеріали для дипломної роботи.

## Запуск PostgreSQL

Найпростіший локальний варіант:

```bash
docker compose up -d
```

Це створить контейнер PostgreSQL:

- host: `localhost`
- port: `5432`
- database: `small_business_db`
- user: `postgres`
- password: `postgres`

Якщо PostgreSQL вже встановлений окремо, потрібно створити базу `small_business_db` і змінити `DATABASE_URL` у файлі `server/.env`.

## Запуск backend

```bash
cd server
npm install
copy .env.example .env
npm run prisma:generate
npm run db:init
npm run db:seed
npm run dev
```

API буде доступний за адресою `http://localhost:5000/api`.

## Запуск frontend

```bash
cd client
npm install
npm run dev
```

Клієнтська частина буде доступна за адресою `http://localhost:5173`.

## Створення бази даних

Команда `npm run db:init` виконує `prisma db push` і створює таблиці в PostgreSQL на основі файлу `server/prisma/schema.prisma`.

Для міграцій у дипломному або production-подібному сценарії можна використати:

```bash
npm run db:migrate
```

## Заповнення тестовими даними

```bash
cd server
npm run db:seed
```

Seed додає користувачів, клієнтів, ресурси, замовлення з різними статусами, оплати і рухи ресурсів.

## Тестовий доступ

- Адміністратор: `admin@business.local` / `admin123`
- Менеджер: `manager@business.local` / `admin123`
- Склад: `warehouse@business.local` / `admin123`
- Власник: `owner@business.local` / `admin123`

## Основні модулі

- `server/src/prisma.js` — підключення Prisma Client.
- `server/prisma/schema.prisma` — структура PostgreSQL-бази.
- `server/prisma/seed.js` — тестові дані.
- `server/src/routes/auth.js` — авторизація та JWT.
- `server/src/routes/customers.js` — клієнти.
- `server/src/routes/orders.js` — замовлення.
- `server/src/services/orderService.js` — алгоритми резервування, списання і скасування.
- `server/src/routes/resources.js` — ресурси і залишки.
- `server/src/routes/payments.js` — оплати.
- `server/src/routes/reports.js` — аналітика і звіти.
- `client/src/pages` — сторінки інтерфейсу.
- `client/src/api/client.js` — REST-клієнт.

