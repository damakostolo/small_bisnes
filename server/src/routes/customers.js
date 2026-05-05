import express from 'express';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'manager', 'owner'), async (req, res, next) => {
  try {
    const search = String(req.query.search || '');
    const customers = await prisma.customer.findMany({
      where: search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } }
            ]
          }
        : undefined,
      orderBy: { createdAt: 'desc' }
    });
    res.json(customers);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authorize('admin', 'manager', 'owner'), async (req, res, next) => {
  try {
    const customer = await prisma.customer.findUnique({ where: { id: Number(req.params.id) } });
    if (!customer) {
      throw createHttpError(404, 'Клієнта не знайдено.');
    }
    res.json(customer);
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { fullName, phone, email, address, notes } = req.body;
    if (!fullName || !phone) {
      throw createHttpError(400, 'ПІБ і телефон клієнта є обовʼязковими.');
    }
    const customer = await prisma.customer.create({
      data: { fullName, phone, email: email || null, address: address || null, notes: notes || null }
    });
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { fullName, phone, email, address, notes } = req.body;
    if (!fullName || !phone) {
      throw createHttpError(400, 'ПІБ і телефон клієнта є обовʼязковими.');
    }
    const customer = await prisma.customer.update({
      where: { id: Number(req.params.id) },
      data: { fullName, phone, email: email || null, address: address || null, notes: notes || null }
    });
    res.json(customer);
  } catch (error) {
    if (error.code === 'P2025') {
      error.status = 404;
      error.message = 'Клієнта не знайдено.';
    }
    next(error);
  }
});

router.delete('/:id', authorize('admin', 'manager'), async (req, res, next) => {
  try {
    await prisma.customer.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      error.status = 404;
      error.message = 'Клієнта не знайдено.';
    }
    next(error);
  }
});

router.get('/:id/orders', authorize('admin', 'manager', 'owner'), async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: Number(req.params.id) },
      include: { customer: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders.map((order) => ({ ...order, customerName: order.customer.fullName })));
  } catch (error) {
    next(error);
  }
});

export default router;
