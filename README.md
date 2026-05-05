# Інформаційна система управління малим бізнесом

Навчальний web-проєкт для кваліфікаційної роботи на тему: «Інформаційна система управління малим бізнесом з урахуванням динаміки замовлень та ресурсів».

Проєкт переведено на архітектуру з окремою PostgreSQL-базою даних і Prisma ORM на сервері.

## Швидкий запуск

1. Запустити PostgreSQL:

```bash
docker compose up -d
```

2. Підготувати backend:

```bash
cd server
npm install
copy .env.example .env
npm run prisma:generate
npm run db:init
npm run db:seed
npm run dev
```

3. Запустити frontend в іншому терміналі:

```bash
cd client
npm install
npm run dev
```

Backend: http://localhost:5000  
Frontend: http://localhost:5173

Тестовий вхід:

- email: `admin@business.local`
- password: `admin123`

