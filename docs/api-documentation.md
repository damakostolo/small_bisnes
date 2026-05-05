# Документація REST API

Базова адреса: `http://localhost:5000/api`.

Для захищених маршрутів потрібно передавати заголовок:

```http
Authorization: Bearer <JWT_TOKEN>
```

## Auth

- `POST /auth/login` — вхід користувача.
- `POST /auth/register` — реєстрація користувача.
- `GET /auth/me` — поточний користувач.

## Users

- `GET /users` — список користувачів, тільки `admin`.
- `POST /users` — створити користувача.
- `PUT /users/:id` — оновити користувача.
- `DELETE /users/:id` — видалити користувача.

## Customers

- `GET /customers?search=` — список і пошук клієнтів.
- `GET /customers/:id` — деталі клієнта.
- `POST /customers` — створити клієнта.
- `PUT /customers/:id` — оновити клієнта.
- `DELETE /customers/:id` — видалити клієнта.
- `GET /customers/:id/orders` — історія замовлень клієнта.

## Resources

- `GET /resources` — список ресурсів.
- `GET /resources/:id` — деталі ресурсу.
- `POST /resources` — створити ресурс.
- `PUT /resources/:id` — оновити ресурс.
- `DELETE /resources/:id` — видалити ресурс, якщо він не використаний у замовленнях.
- `GET /resources/low-stock` — ресурси з критичним залишком.

## Orders

- `GET /orders?status=` — список замовлень.
- `GET /orders/:id` — деталі замовлення.
- `POST /orders` — створити замовлення.
- `PUT /orders/:id` — оновити нове замовлення.
- `DELETE /orders/:id` — видалити нове або скасоване замовлення.
- `PATCH /orders/:id/status` — змінити статус.
- `POST /orders/:id/confirm` — підтвердити замовлення і зарезервувати ресурси.
- `POST /orders/:id/complete` — завершити замовлення і списати ресурси.
- `POST /orders/:id/cancel` — скасувати замовлення і зняти резерв.

## Payments

- `GET /payments` — журнал оплат.
- `POST /payments` — додати оплату.
- `GET /orders/:id/payments` — оплати конкретного замовлення.

## Reports

- `GET /reports/dashboard` — статистика головної панелі.
- `GET /reports/orders-dynamics` — динаміка замовлень.
- `GET /reports/popular-resources` — популярні ресурси.
- `GET /reports/low-stock` — критичні залишки.
- `GET /reports/summary` — зведений звіт за період.

