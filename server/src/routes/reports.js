import express from 'express';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { ACTIVE_ORDER_STATUSES } from '../constants.js';
import { mapResource } from '../services/orderService.js';

const router = express.Router();

router.use(authenticate);

function periodFilter(query) {
  return {
    from: query.from ? new Date(query.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: query.to ? new Date(`${query.to}T23:59:59`) : new Date()
  };
}

function groupOrdersByDay(orders) {
  const grouped = new Map();
  for (const order of orders) {
    const date = order.createdAt.toISOString().slice(0, 10);
    const current = grouped.get(date) || { date, count: 0, amount: 0 };
    current.count += 1;
    current.amount += Number(order.totalAmount);
    grouped.set(date, current);
  }
  return [...grouped.values()].sort((a, b) => a.date.localeCompare(b.date));
}

async function lowStockResources() {
  const resources = await prisma.resource.findMany({ orderBy: { quantity: 'asc' } });
  return resources.filter((resource) => Number(resource.quantity) <= Number(resource.minQuantity)).map(mapResource);
}

router.get('/dashboard', authorize('admin', 'owner', 'manager', 'warehouse'), async (req, res, next) => {
  try {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const dynamicsStart = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);

    const [ordersThisMonth, activeOrders, completedOrders, revenue, lowStock, dynamicsOrders] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.order.count({ where: { status: { in: ACTIVE_ORDER_STATUSES } } }),
      prisma.order.count({ where: { status: 'completed' } }),
      prisma.payment.aggregate({ where: { status: 'paid' }, _sum: { amount: true } }),
      lowStockResources(),
      prisma.order.findMany({
        where: { createdAt: { gte: dynamicsStart } },
        select: { createdAt: true, totalAmount: true },
        orderBy: { createdAt: 'asc' }
      })
    ]);

    res.json({
      ordersThisMonth,
      activeOrders,
      completedOrders,
      revenue: revenue._sum.amount || 0,
      lowStockResources: lowStock.length,
      dynamics: groupOrdersByDay(dynamicsOrders)
    });
  } catch (error) {
    next(error);
  }
});

router.get('/orders-dynamics', authorize('admin', 'owner', 'manager'), async (req, res, next) => {
  try {
    const { from, to } = periodFilter(req.query);
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: from, lte: to } },
      select: { createdAt: true, totalAmount: true },
      orderBy: { createdAt: 'asc' }
    });
    res.json(groupOrdersByDay(orders));
  } catch (error) {
    next(error);
  }
});

router.get('/popular-resources', authorize('admin', 'owner', 'manager'), async (req, res, next) => {
  try {
    const items = await prisma.orderItem.findMany({
      where: { order: { status: { not: 'cancelled' } } },
      include: { resource: true }
    });
    const grouped = new Map();
    for (const item of items) {
      const current = grouped.get(item.resourceId) || {
        id: item.resourceId,
        name: item.resource.name,
        category: item.resource.category,
        usedQuantity: 0,
        totalAmount: 0
      };
      current.usedQuantity += Number(item.quantity);
      current.totalAmount += Number(item.subtotal);
      grouped.set(item.resourceId, current);
    }
    res.json([...grouped.values()].sort((a, b) => b.usedQuantity - a.usedQuantity).slice(0, 10));
  } catch (error) {
    next(error);
  }
});

router.get('/low-stock', authorize('admin', 'owner', 'manager', 'warehouse'), async (req, res, next) => {
  try {
    res.json(await lowStockResources());
  } catch (error) {
    next(error);
  }
});

router.get('/summary', authorize('admin', 'owner', 'manager'), async (req, res, next) => {
  try {
    const { from, to } = periodFilter(req.query);
    const [ordersCount, completedAmount, paidRevenue, activeOrders, completedOrders] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: from, lte: to } } }),
      prisma.order.aggregate({
        where: { status: 'completed', createdAt: { gte: from, lte: to } },
        _sum: { totalAmount: true }
      }),
      prisma.payment.aggregate({
        where: { status: 'paid', createdAt: { gte: from, lte: to } },
        _sum: { amount: true }
      }),
      prisma.order.findMany({
        where: { status: { in: ACTIVE_ORDER_STATUSES } },
        include: { customer: true },
        orderBy: { deadline: 'asc' }
      }),
      prisma.order.findMany({
        where: { status: 'completed' },
        include: { customer: true },
        orderBy: { updatedAt: 'desc' },
        take: 20
      })
    ]);

    res.json({
      period: { from, to },
      ordersCount,
      completedOrdersAmount: completedAmount._sum.totalAmount || 0,
      paidRevenue: paidRevenue._sum.amount || 0,
      activeOrders: activeOrders.map((order) => ({ ...order, customerName: order.customer.fullName })),
      completedOrders: completedOrders.map((order) => ({ ...order, customerName: order.customer.fullName }))
    });
  } catch (error) {
    next(error);
  }
});

export default router;
