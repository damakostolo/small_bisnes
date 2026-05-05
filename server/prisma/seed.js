import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import {
  cancelOrder,
  completeOrder,
  replaceOrderItems,
  reserveOrderResources,
  updateOrderPaymentStatus
} from '../src/services/orderService.js';

const prisma = new PrismaClient();

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function resetDatabase() {
  await prisma.resourceMovement.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
}

async function createOrder({ customerId, deadline, comment, items, createdAt }) {
  const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const order = await prisma.order.create({
    data: {
      customerId,
      status: 'new',
      totalAmount,
      paymentStatus: 'unpaid',
      deadline,
      comment,
      createdAt,
      updatedAt: createdAt
    }
  });
  await replaceOrderItems(prisma, order.id, items);
  return order.id;
}

async function addPayment(orderId, amount, method, createdAt) {
  await prisma.payment.create({
    data: {
      orderId,
      amount,
      method,
      status: 'paid',
      paidAt: createdAt,
      createdAt
    }
  });
  await updateOrderPaymentStatus(prisma, orderId);
}

async function main() {
  await resetDatabase();

  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.createMany({
    data: [
      { name: 'Адміністратор', email: 'admin@business.local', passwordHash, role: 'admin' },
      { name: 'Менеджер', email: 'manager@business.local', passwordHash, role: 'manager' },
      { name: 'Комірник', email: 'warehouse@business.local', passwordHash, role: 'warehouse' },
      { name: 'Власник', email: 'owner@business.local', passwordHash, role: 'owner' }
    ]
  });

  const [ivan, olena, masterPlus, bondarenko] = await Promise.all([
    prisma.customer.create({ data: { fullName: 'Іван Петренко', phone: '+380501112233', email: 'ivan.petrenko@example.com', address: 'м. Київ, вул. Садова, 12', notes: 'Постійний клієнт' } }),
    prisma.customer.create({ data: { fullName: 'Олена Коваль', phone: '+380672224455', email: 'olena.koval@example.com', address: 'м. Львів, вул. Галицька, 8', notes: 'Просить телефонувати після 14:00' } }),
    prisma.customer.create({ data: { fullName: 'ТОВ "Майстер Плюс"', phone: '+380443334455', email: 'office@master-plus.example', address: 'м. Київ, просп. Перемоги, 44', notes: 'Корпоративний клієнт' } }),
    prisma.customer.create({ data: { fullName: 'ФОП Бондаренко', phone: '+380932227788', email: 'bondarenko.fop@example.com', address: 'м. Дніпро, вул. Робоча, 5', notes: 'Оплата переказом' } })
  ]);

  const [boxes, coffee, paper, detail, delivery, masterHours] = await Promise.all([
    prisma.resource.create({ data: { name: 'Пакувальні коробки', category: 'Пакування', unit: 'шт', quantity: 120, reservedQuantity: 0, minQuantity: 30, price: 18, status: 'active' } }),
    prisma.resource.create({ data: { name: 'Кава мелена', category: 'Товари', unit: 'кг', quantity: 45, reservedQuantity: 0, minQuantity: 8, price: 260, status: 'active' } }),
    prisma.resource.create({ data: { name: 'Папір офісний', category: 'Канцелярія', unit: 'пачка', quantity: 9, reservedQuantity: 0, minQuantity: 10, price: 180, status: 'active' } }),
    prisma.resource.create({ data: { name: 'Деталь A-100', category: 'Комплектуючі', unit: 'шт', quantity: 75, reservedQuantity: 0, minQuantity: 15, price: 95, status: 'active' } }),
    prisma.resource.create({ data: { name: 'Послуга доставки', category: 'Послуги', unit: 'послуга', quantity: 999, reservedQuantity: 0, minQuantity: 20, price: 150, status: 'active' } }),
    prisma.resource.create({ data: { name: 'Робочий час майстра', category: 'Послуги', unit: 'год', quantity: 160, reservedQuantity: 0, minQuantity: 24, price: 450, status: 'active' } })
  ]);

  await createOrder({
    customerId: ivan.id,
    deadline: daysAgo(-5),
    comment: 'Нове замовлення на пакування і доставку',
    createdAt: daysAgo(1),
    items: [
      { resourceId: boxes.id, quantity: 12, price: 18 },
      { resourceId: delivery.id, quantity: 1, price: 150 }
    ]
  });

  const order2 = await createOrder({
    customerId: olena.id,
    deadline: daysAgo(-3),
    comment: 'Кава для офісу',
    createdAt: daysAgo(2),
    items: [
      { resourceId: coffee.id, quantity: 4, price: 260 },
      { resourceId: boxes.id, quantity: 8, price: 18 }
    ]
  });
  await reserveOrderResources(prisma, order2);

  const order3 = await createOrder({
    customerId: masterPlus.id,
    deadline: daysAgo(-1),
    comment: 'Комплектуючі та робота майстра',
    createdAt: daysAgo(7),
    items: [
      { resourceId: detail.id, quantity: 14, price: 95 },
      { resourceId: masterHours.id, quantity: 6, price: 450 }
    ]
  });
  await reserveOrderResources(prisma, order3);
  await prisma.order.update({ where: { id: order3 }, data: { status: 'in_progress' } });
  await addPayment(order3, 1200, 'bank_transfer', daysAgo(4));

  const order4 = await createOrder({
    customerId: bondarenko.id,
    deadline: daysAgo(-2),
    comment: 'Виконане замовлення з повною оплатою',
    createdAt: daysAgo(12),
    items: [
      { resourceId: paper.id, quantity: 3, price: 180 },
      { resourceId: delivery.id, quantity: 1, price: 150 }
    ]
  });
  await reserveOrderResources(prisma, order4);
  await completeOrder(prisma, order4);
  await addPayment(order4, 690, 'cash', daysAgo(10));

  const order5 = await createOrder({
    customerId: ivan.id,
    deadline: daysAgo(-8),
    comment: 'Скасоване замовлення',
    createdAt: daysAgo(15),
    items: [
      { resourceId: detail.id, quantity: 8, price: 95 },
      { resourceId: masterHours.id, quantity: 2, price: 450 }
    ]
  });
  await reserveOrderResources(prisma, order5);
  await cancelOrder(prisma, order5);

  await createOrder({
    customerId: masterPlus.id,
    deadline: daysAgo(2),
    comment: 'Нове замовлення на папір',
    createdAt: daysAgo(0),
    items: [
      { resourceId: paper.id, quantity: 2, price: 180 },
      { resourceId: delivery.id, quantity: 1, price: 150 }
    ]
  });

  await prisma.order.update({ where: { id: order2 }, data: { status: 'waiting_payment' } });
  await addPayment(order2, 600, 'card', daysAgo(1));

  console.log('Seed data created in PostgreSQL.');
  console.log('Login: admin@business.local');
  console.log('Password: admin123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
