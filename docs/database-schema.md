# Опис бази даних PostgreSQL

Основна модель бази даних описана у файлі `server/prisma/schema.prisma`. Prisma створює таблиці в окремій PostgreSQL-базі через `DATABASE_URL`.

## User

Зберігає облікові записи користувачів системи.

Поля: `id`, `name`, `email`, `passwordHash`, `role`, `createdAt`.

Ролі: `admin`, `manager`, `warehouse`, `owner`.

## Customer

Зберігає клієнтів малого бізнесу.

Поля: `id`, `fullName`, `phone`, `email`, `address`, `notes`, `createdAt`.

## Order

Зберігає замовлення клієнтів.

Поля: `id`, `customerId`, `status`, `totalAmount`, `paymentStatus`, `deadline`, `comment`, `createdAt`, `updatedAt`.

Статуси: `new`, `confirmed`, `in_progress`, `waiting_payment`, `completed`, `cancelled`.

## OrderItem

Зберігає позиції замовлення.

Поля: `id`, `orderId`, `resourceId`, `quantity`, `price`, `subtotal`.

## Resource

Зберігає ресурси підприємства.

Поля: `id`, `name`, `category`, `unit`, `quantity`, `reservedQuantity`, `minQuantity`, `price`, `status`, `createdAt`, `updatedAt`.

`availableQuantity = quantity - reservedQuantity`. Якщо `quantity <= minQuantity`, система показує попередження про критичний залишок.

## Payment

Зберігає оплати за замовленнями.

Поля: `id`, `orderId`, `amount`, `method`, `status`, `paidAt`, `createdAt`.

## ResourceMovement

Фіксує рух ресурсів.

Поля: `id`, `resourceId`, `orderId`, `type`, `quantity`, `comment`, `createdAt`.

Типи руху: `reserve`, `write_off`, `cancel_reserve`, `manual_adjustment`.

## Зв'язки

- Один клієнт має багато замовлень.
- Одне замовлення має багато позицій.
- Одна позиція замовлення пов'язана з одним ресурсом.
- Одне замовлення має багато оплат.
- Рух ресурсу може бути пов'язаний із замовленням.

## Файли

- `server/prisma/schema.prisma` — основна ORM-схема.
- `database/schema.sql` — SQL-довідка для PostgreSQL.
- `database/examples.sql` — приклади SQL-запитів для звітів і перевірок.
