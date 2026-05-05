import express from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';
import { ROLES } from '../constants.js';

const router = express.Router();

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

router.use(authenticate, authorize('admin'));

router.get('/', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(users.map(publicUser));
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !ROLES.includes(role)) {
      throw createHttpError(400, 'Заповніть імʼя, email, пароль і коректну роль.');
    }

    const user = await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 10), role }
    });
    res.status(201).json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !ROLES.includes(role)) {
      throw createHttpError(400, 'Заповніть імʼя, email і коректну роль.');
    }

    const existing = await prisma.user.findUnique({ where: { id: Number(req.params.id) } });
    if (!existing) {
      throw createHttpError(404, 'Користувача не знайдено.');
    }

    const user = await prisma.user.update({
      where: { id: Number(req.params.id) },
      data: {
        name,
        email,
        role,
        passwordHash: password ? await bcrypt.hash(password, 10) : existing.passwordHash
      }
    });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === Number(req.user.id)) {
      throw createHttpError(400, 'Неможливо видалити власний обліковий запис.');
    }
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') {
      error.status = 404;
      error.message = 'Користувача не знайдено.';
    }
    next(error);
  }
});

export default router;
