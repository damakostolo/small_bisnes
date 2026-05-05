import express from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { authenticate, signUserToken } from '../middleware/auth.js';
import { createHttpError } from '../middleware/error.js';
import { ROLES } from '../constants.js';

const router = express.Router();

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw createHttpError(400, 'Email і пароль є обовʼязковими.');
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const isValid = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!isValid) {
      throw createHttpError(401, 'Невірний email або пароль.');
    }

    res.json({ token: signUserToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'manager' } = req.body;
    if (!name || !email || !password) {
      throw createHttpError(400, 'Імʼя, email і пароль є обовʼязковими.');
    }
    if (!ROLES.includes(role)) {
      throw createHttpError(400, 'Некоректна роль користувача.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role }
    });

    res.status(201).json({ user: publicUser(user), token: signUserToken(user) });
  } catch (error) {
    if (error.code === 'P2002') {
      error.status = 409;
      error.message = 'Користувач із таким email вже існує.';
    }
    next(error);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: Number(req.user.id) } });
    if (!user) {
      throw createHttpError(404, 'Користувача не знайдено.');
    }
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

export default router;
