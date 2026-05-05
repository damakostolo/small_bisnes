-- Отримання активних замовлень
SELECT o.*, c."fullName" AS "customerName"
FROM orders o
JOIN customers c ON c.id = o."customerId"
WHERE o.status IN ('new', 'confirmed', 'in_progress', 'waiting_payment')
ORDER BY o.deadline ASC;

-- Отримання залишків ресурсів
SELECT
  id,
  name,
  category,
  unit,
  quantity,
  "reservedQuantity",
  quantity - "reservedQuantity" AS "availableQuantity",
  "minQuantity"
FROM resources
ORDER BY category, name;

-- Пошук замовлень клієнта
SELECT o.*
FROM orders o
WHERE o."customerId" = 1
ORDER BY o."createdAt" DESC;

-- Підрахунок кількості замовлень за період
SELECT COUNT(*) AS "ordersCount"
FROM orders
WHERE "createdAt" BETWEEN '2026-04-01' AND '2026-04-30';

-- Визначення популярних ресурсів
SELECT r.name, SUM(oi.quantity) AS "usedQuantity", SUM(oi.subtotal) AS "totalAmount"
FROM order_items oi
JOIN resources r ON r.id = oi."resourceId"
JOIN orders o ON o.id = oi."orderId"
WHERE o.status != 'cancelled'
GROUP BY r.id, r.name
ORDER BY "usedQuantity" DESC;

-- Визначення ресурсів із критичним залишком
SELECT *
FROM resources
WHERE quantity <= "minQuantity"
ORDER BY quantity ASC;
