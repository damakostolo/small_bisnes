import { createHttpError } from '../middleware/error.js';

export function mapResource(resource) {
  if (!resource) return resource;
  return {
    ...resource,
    availableQuantity: Number(resource.quantity) - Number(resource.reservedQuantity)
  };
}

export function mapOrder(order) {
  if (!order) return order;

  return {
    ...order,
    customerName: order.customer?.fullName,
    customerPhone: order.customer?.phone,
    items: (order.items || []).map((item) => ({
      ...item,
      resourceName: item.resource?.name,
      unit: item.resource?.unit,
      resourceQuantity: item.resource?.quantity,
      reservedQuantity: item.resource?.reservedQuantity,
      availableQuantity: item.resource
        ? Number(item.resource.quantity) - Number(item.resource.reservedQuantity)
        : 0
    })),
    payments: order.payments || []
  };
}

export async function getOrderById(prisma, id) {
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
    include: {
      customer: true,
      items: { include: { resource: true }, orderBy: { id: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' } }
    }
  });

  if (!order) {
    throw createHttpError(404, 'Замовлення не знайдено.');
  }

  return mapOrder(order);
}

export function calculateTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
}

export async function replaceOrderItems(prisma, orderId, items) {
  await prisma.orderItem.deleteMany({ where: { orderId: Number(orderId) } });

  for (const item of items) {
    const quantity = Number(item.quantity);
    const price = Number(item.price);

    if (!item.resourceId || quantity <= 0 || price < 0) {
      throw createHttpError(400, 'Некоректні позиції замовлення.');
    }

    await prisma.orderItem.create({
      data: {
        orderId: Number(orderId),
        resourceId: Number(item.resourceId),
        quantity,
        price,
        subtotal: quantity * price
      }
    });
  }
}

export async function assertResourcesAvailable(prisma, orderId) {
  const items = await prisma.orderItem.findMany({
    where: { orderId: Number(orderId) },
    include: { resource: true }
  });

  if (items.length === 0) {
    throw createHttpError(400, 'Замовлення має містити хоча б одну позицію.');
  }

  const unavailable = items.filter((item) => {
    const available = Number(item.resource.quantity) - Number(item.resource.reservedQuantity);
    return available < Number(item.quantity);
  });

  if (unavailable.length > 0) {
    throw createHttpError(
      400,
      `Недостатньо ресурсів: ${unavailable.map((item) => item.resource.name).join(', ')}.`
    );
  }

  return items;
}

export async function reserveOrderResources(prisma, orderId) {
  const id = Number(orderId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw createHttpError(404, 'Замовлення не знайдено.');
  }
  if (order.status !== 'new') {
    throw createHttpError(400, 'Підтвердити можна лише нове замовлення.');
  }

  await prisma.$transaction(async (tx) => {
    const items = await assertResourcesAvailable(tx, id);

    for (const item of items) {
      await tx.resource.update({
        where: { id: item.resourceId },
        data: { reservedQuantity: { increment: item.quantity } }
      });
      await tx.resourceMovement.create({
        data: {
          resourceId: item.resourceId,
          orderId: id,
          type: 'reserve',
          quantity: item.quantity,
          comment: 'Резервування ресурсів під підтверджене замовлення'
        }
      });
    }

    await tx.order.update({
      where: { id },
      data: { status: 'confirmed' }
    });
  });

  return getOrderById(prisma, id);
}

export async function completeOrder(prisma, orderId) {
  const id = Number(orderId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw createHttpError(404, 'Замовлення не знайдено.');
  }
  if (!['confirmed', 'in_progress', 'waiting_payment'].includes(order.status)) {
    throw createHttpError(400, 'Завершити можна лише активне зарезервоване замовлення.');
  }

  await prisma.$transaction(async (tx) => {
    const items = await tx.orderItem.findMany({ where: { orderId: id }, include: { resource: true } });

    for (const item of items) {
      if (Number(item.resource.reservedQuantity) < Number(item.quantity)) {
        throw createHttpError(400, 'Резерв для списання ресурсів не знайдено.');
      }

      await tx.resource.update({
        where: { id: item.resourceId },
        data: {
          quantity: { decrement: item.quantity },
          reservedQuantity: { decrement: item.quantity }
        }
      });
      await tx.resourceMovement.create({
        data: {
          resourceId: item.resourceId,
          orderId: id,
          type: 'write_off',
          quantity: item.quantity,
          comment: 'Списання ресурсів після виконання замовлення'
        }
      });
    }

    await tx.order.update({
      where: { id },
      data: { status: 'completed' }
    });
  });

  return getOrderById(prisma, id);
}

export async function cancelOrder(prisma, orderId) {
  const id = Number(orderId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw createHttpError(404, 'Замовлення не знайдено.');
  }
  if (order.status === 'completed') {
    throw createHttpError(400, 'Виконане замовлення не можна скасувати.');
  }
  if (order.status === 'cancelled') {
    return getOrderById(prisma, id);
  }

  await prisma.$transaction(async (tx) => {
    if (['confirmed', 'in_progress', 'waiting_payment'].includes(order.status)) {
      const items = await tx.orderItem.findMany({ where: { orderId: id } });

      for (const item of items) {
        const resource = await tx.resource.findUnique({ where: { id: item.resourceId } });
        const nextReserved = Math.max(Number(resource.reservedQuantity) - Number(item.quantity), 0);

        await tx.resource.update({
          where: { id: item.resourceId },
          data: { reservedQuantity: nextReserved }
        });
        await tx.resourceMovement.create({
          data: {
            resourceId: item.resourceId,
            orderId: id,
            type: 'cancel_reserve',
            quantity: item.quantity,
            comment: 'Зняття резерву через скасування замовлення'
          }
        });
      }
    }

    await tx.order.update({
      where: { id },
      data: { status: 'cancelled' }
    });
  });

  return getOrderById(prisma, id);
}

export async function updateOrderPaymentStatus(prisma, orderId) {
  const id = Number(orderId);
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw createHttpError(404, 'Замовлення не знайдено.');
  }

  const payment = await prisma.payment.aggregate({
    where: { orderId: id, status: 'paid' },
    _sum: { amount: true }
  });

  const paidAmount = Number(payment._sum.amount || 0);
  let status = 'unpaid';
  if (paidAmount > 0 && paidAmount < Number(order.totalAmount)) {
    status = 'partial';
  }
  if (paidAmount >= Number(order.totalAmount) && Number(order.totalAmount) > 0) {
    status = 'paid';
  }

  await prisma.order.update({
    where: { id },
    data: { paymentStatus: status }
  });

  return status;
}
