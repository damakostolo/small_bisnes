import express from 'express';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';
import { PAYMENT_METHODS } from '../constants.js';
import { updateOrderPaymentStatus } from '../services/orderService.js';

const router = express.Router();

router.use(authenticate);

function mapPayment(payment) {
  return {
    ...payment,
    totalAmount: payment.order?.totalAmount,
    paymentStatus: payment.order?.paymentStatus,
    customerName: payment.order?.customer?.fullName
  };
}

router.get('/', authorize('admin', 'manager', 'owner'), async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      include: { order: { include: { customer: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(payments.map(mapPayment));
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { orderId, amount, method, status = 'paid', paidAt } = req.body;
    if (!orderId || Number(amount) <= 0 || !PAYMENT_METHODS.includes(method)) {
      throw createHttpError(400, 'Вкажіть замовлення, суму і спосіб оплати.');
    }

    const order = await prisma.order.findUnique({ where: { id: Number(orderId) } });
    if (!order) {
      throw createHttpError(404, 'Замовлення не знайдено.');
    }

    const payment = await prisma.payment.create({
      data: {
        orderId: Number(orderId),
        amount: Number(amount),
        method,
        status,
        paidAt: paidAt ? new Date(paidAt) : new Date()
      }
    });
    await updateOrderPaymentStatus(prisma, orderId);

    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
});

router.get('/orders/:id/payments', authorize('admin', 'manager', 'owner'), async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { orderId: Number(req.params.id) },
      orderBy: { createdAt: 'desc' }
    });
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

export default router;
