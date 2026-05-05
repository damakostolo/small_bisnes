import express from 'express';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';
import { mapResource } from '../services/orderService.js';

const router = express.Router();

router.use(authenticate);

router.get('/low-stock', authorize('admin', 'warehouse', 'owner'), async (req, res, next) => {
  try {
    const resources = await prisma.resource.findMany({
      orderBy: { quantity: 'asc' }
    });
    res.json(resources.filter((resource) => Number(resource.quantity) <= Number(resource.minQuantity)).map(mapResource));
  } catch (error) {
    next(error);
  }
});

router.get('/', authorize('admin', 'manager', 'warehouse', 'owner'), async (req, res, next) => {
  try {
    const { category = '', status = '' } = req.query;
    const resources = await prisma.resource.findMany({
      where: {
        ...(category ? { category: String(category) } : {}),
        ...(status ? { status: String(status) } : {})
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }]
    });
    res.json(resources.map(mapResource));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authorize('admin', 'manager', 'warehouse', 'owner'), async (req, res, next) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: Number(req.params.id) } });
    if (!resource) {
      throw createHttpError(404, 'Ресурс не знайдено.');
    }
    res.json(mapResource(resource));
  } catch (error) {
    next(error);
  }
});

router.post('/', authorize('admin', 'warehouse'), async (req, res, next) => {
  try {
    const { name, category, unit, quantity, reservedQuantity = 0, minQuantity, price, status = 'active' } = req.body;
    if (!name || !category || !unit || Number(quantity) < 0 || Number(minQuantity) < 0 || Number(price) < 0) {
      throw createHttpError(400, 'Заповніть коректні дані ресурсу.');
    }
    if (Number(reservedQuantity) > Number(quantity)) {
      throw createHttpError(400, 'Зарезервована кількість не може перевищувати загальну.');
    }

    const resource = await prisma.resource.create({
      data: {
        name,
        category,
        unit,
        quantity: Number(quantity),
        reservedQuantity: Number(reservedQuantity),
        minQuantity: Number(minQuantity),
        price: Number(price),
        status
      }
    });
    res.status(201).json(mapResource(resource));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authorize('admin', 'warehouse'), async (req, res, next) => {
  try {
    const { name, category, unit, quantity, reservedQuantity, minQuantity, price, status } = req.body;
    if (!name || !category || !unit || Number(quantity) < 0 || Number(reservedQuantity) < 0 || Number(minQuantity) < 0 || Number(price) < 0) {
      throw createHttpError(400, 'Заповніть коректні дані ресурсу.');
    }
    if (Number(reservedQuantity) > Number(quantity)) {
      throw createHttpError(400, 'Зарезервована кількість не може перевищувати загальну.');
    }

    const resource = await prisma.resource.update({
      where: { id: Number(req.params.id) },
      data: {
        name,
        category,
        unit,
        quantity: Number(quantity),
        reservedQuantity: Number(reservedQuantity),
        minQuantity: Number(minQuantity),
        price: Number(price),
        status: status || 'active'
      }
    });
    res.json(mapResource(resource));
  } catch (error) {
    if (error.code === 'P2025') {
      error.status = 404;
      error.message = 'Ресурс не знайдено.';
    }
    next(error);
  }
});

router.delete('/:id', authorize('admin', 'warehouse'), async (req, res, next) => {
  try {
    const used = await prisma.orderItem.findFirst({ where: { resourceId: Number(req.params.id) } });
    if (used) {
      throw createHttpError(400, 'Ресурс вже використовується в замовленнях. Змініть статус на inactive.');
    }

    await prisma.resource.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      error.status = 404;
      error.message = 'Ресурс не знайдено.';
    }
    next(error);
  }
});

export default router;
