import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, role } = req.body;
    
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: 'Conflict', message: 'Email already exists' });
      return;
    }

    const user = await prisma.user.create({
      data: { name, email, role: role || 'VIEWER' }
    });

    res.status(201).json({ message: 'User created', user });
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await prisma.user.update({
      where: { id: id as string },
      data: { role }
    });

    res.status(200).json({ message: 'User role updated', user });
  } catch (error) {
    // Prisma throws P2025 if record not found
    if ((error as any).code === 'P2025') {
       res.status(404).json({ error: 'Not Found', message: 'User not found' });
       return;
    }
    next(error);
  }
};

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await prisma.user.update({
      where: { id: id as string },
      data: { isActive }
    });

    res.status(200).json({ message: 'User status updated', user });
  } catch (error) {
    if ((error as any).code === 'P2025') {
       res.status(404).json({ error: 'Not Found', message: 'User not found' });
       return;
    }
    next(error);
  }
};
