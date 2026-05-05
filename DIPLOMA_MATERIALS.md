# Матеріали для дипломної роботи

У проєкті є готові матеріали для розділів проєктування, реалізації та тестування. Усі діаграми збережено в одному редагованому файлі Draw.io:

- `docs/diagrams.drawio`

Його можна відкрити у diagrams.net / draw.io через `File -> Open From -> Device`.

## Рисунки

| Рисунок | Що показати | Джерело в проєкті |
|---|---|---|
| Рисунок 2.1 – Архітектура інформаційної системи | Browser, React client, REST API, Express server, Prisma ORM, PostgreSQL DB | `docs/diagrams.drawio`, сторінка `2.1 Architecture` |
| Рисунок 2.2 – Модульна структура системи | Auth, Customers, Orders, Resources, Payments, Reports, Users | `docs/diagrams.drawio`, сторінка `2.2 Modules` |
| Рисунок 2.3 – Логічна модель бази даних | User, Customer, Order, OrderItem, Resource, Payment, ResourceMovement | `docs/diagrams.drawio`, сторінка `2.3 Database` |
| Рисунок 2.4 – Алгоритм оброблення замовлення | Створення, перевірка, підтвердження, виконання, оплата | `docs/diagrams.drawio`, сторінка `2.4 Order Algorithm` |
| Рисунок 2.5 – Алгоритм перевірки доступності ресурсів | `availableQuantity = quantity - reservedQuantity` | `docs/diagrams.drawio`, сторінка `2.5 Resource Check` |
| Рисунок 3.1 – Структура серверної частини | `routes`, `services`, `middleware`, `prisma`, `prisma.js` | `docs/diagrams.drawio`, сторінка `3.1 Server Structure` |
| Рисунок 3.2 – Сторінка авторизації | Форма входу, JWT, тестові облікові дані | `client/src/pages/Login.jsx` |
| Рисунок 3.3 – Головна панель системи | Статистичні картки і графік | `client/src/pages/Dashboard.jsx` |
| Рисунок 3.4 – Сторінка керування замовленнями | Таблиця замовлень, статуси, створення | `client/src/pages/Orders.jsx`, `client/src/pages/OrderDetails.jsx` |
| Рисунок 3.5 – Сторінка керування ресурсами | Залишки, резерви, критичні ресурси | `client/src/pages/Resources.jsx` |
| Рисунок 3.6 – Сторінка звітів | Період, динаміка, популярні ресурси | `client/src/pages/Reports.jsx` |

## Що використати в тексті дипломної роботи

- Проєктування архітектури системи: `docs/diploma-description.md`, `docs/diagrams.drawio`.
- Проєктування бази даних: `docs/database-schema.md`, `server/prisma/schema.prisma`, `database/schema.sql`.
- Алгоритм оброблення замовлення: `server/src/services/orderService.js`.
- Алгоритм перевірки ресурсів: функція `assertResourcesAvailable` у `server/src/services/orderService.js`.
- Реалізація серверної частини: `server/src/app.js`, `server/src/routes`.
- Реалізація клієнтської частини: `client/src/App.jsx`, `client/src/pages`.
- Тестування: `docs/testing.md`.
- Оцінювання ефективності впровадження: можна описати скорочення ручної перевірки залишків, зменшення помилок резервування, прозорість оплат і швидке формування звітів.
