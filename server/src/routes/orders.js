import express from 'express';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';
import {
  calculateTotal,
  cancelOrder,
  completeOrder,
  getOrderById,
  replaceOrderItems,
  reserveOrderResources
} from '../services/orderService.js';
import { ORDER_STATUSES } from '../constants.js';

const router = express.Router();

router.use(authenticate);

function parseDeadline(value) {
  return value ? new Date(value) : null;
}

async function mapOrderList(order) {
  const paid = order.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  return {
    ...order,
    customerName: order.customer.fullName,
    paidAmount: paid
  };
}

router.get('/', authorize('admin', 'manager', 'warehouse', 'owner'), async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const orders = await prisma.order.findMany({
      where: status ? { status: String(status) } : undefined,
      include: {
        customer: true,
        payments: { where: { status: 'paid' } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(await Promise.all(orders.map(mapOrderList)));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authorize('admin', 'manager', 'warehouse', 'owner'), async (req, res, next) => {
  try {
    res.json(await getOrderById(prisma, req.params.id));
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { customerId, deadline, comment = '', items = [] } = req.body;
    if (!customerId || !Array.isArray(items) || items.length === 0) {
      throw createHttpError(400, 'Виберіть клієнта і додайте позиції замовлення.');
    }

    const totalAmount = calculateTotal(items);
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          customerId: Number(customerId),
          status: 'new',
          totalAmount,
          paymentStatus: 'unpaid',
          deadline: parseDeadline(deadline),
          comment
        }
      });
      await replaceOrderItems(tx, created.id, items);
      return created;
    });

    res.status(201).json(await getOrderById(prisma, order.id));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { customerId, deadline, comment = '', items = [] } = req.body;
    if (!customerId || !Array.isArray(items) || items.length === 0) {
      throw createHttpError(400, 'Виберіть клієнта і додайте позиції замовлення.');
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw createHttpError(404, 'Замовлення не знайдено.');
    }
    if (order.status !== 'new') {
      throw createHttpError(400, 'Редагувати позиції можна лише у новому замовленні.');
    }

    const totalAmount = calculateTotal(items);
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: {
          customerId: Number(customerId),
          totalAmount,
          deadline: parseDeadline(deadline),
          comment
        }
      });
      await replaceOrderItems(tx, id, items);
    });

    res.json(await getOrderById(prisma, id));
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw createHttpError(404, 'Замовлення не знайдено.');
    }
    if (!['new', 'cancelled'].includes(order.status)) {
      throw createHttpError(400, 'Перед видаленням активне замовлення потрібно скасувати.');
    }
    await prisma.order.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      throw createHttpError(400, 'Некоректний статус замовлення.');
    }
    if (status === 'confirmed') {
      return res.json(await reserveOrderResources(prisma, req.params.id));
    }
    if (status === 'completed') {
      return res.json(await completeOrder(prisma, req.params.id));
    }
    if (status === 'cancelled') {
      return res.json(await cancelOrder(prisma, req.params.id));
    }

    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw createHttpError(404, 'Замовлення не знайдено.');
    }
    if (order.status === 'new' && ['in_progress', 'waiting_payment'].includes(status)) {
      throw createHttpError(400, 'Спочатку підтвердьте замовлення і зарезервуйте ресурси.');
    }
    await prisma.order.update({ where: { id }, data: { status } });
    res.json(await getOrderById(prisma, id));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/confirm', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    res.json(await reserveOrderResources(prisma, req.params.id));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/complete', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    res.json(await completeOrder(prisma, req.params.id));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/cancel', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    res.json(await cancelOrder(prisma, req.params.id));
  } catch (error) {
    next(error);
  }
});

export default router;
