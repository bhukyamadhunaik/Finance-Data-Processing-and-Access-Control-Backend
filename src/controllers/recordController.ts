import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const createRecord = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { amount, category, type, date, notes } = req.body;
    const userId = req.user!.id; // Authenticated request guarantees user exists

    const record = await prisma.financialRecord.create({
      data: {
        amount,
        category,
        type,
        date: date ? new Date(date) : undefined,
        notes,
        userId
      }
    });

    res.status(201).json({ message: 'Record created', record });
  } catch (error) {
    next(error);
  }
};

export const listRecords = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;
    
    // Pagination math
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build filter
    const where: any = { isDeleted: false };
    if (type) where.type = type;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    // Role check: If ANALYST, maybe they can see all. Wait, requirements say:
    // "An analyst may be allowed to read records and access summaries"
    // "An admin may be allowed full management access"
    // So both can read all records.

    const [total, records] = await Promise.all([
      prisma.financialRecord.count({ where }),
      prisma.financialRecord.findMany({
        where,
        skip,
        take,
        orderBy: { date: 'desc' }
      })
    ]);

    res.status(200).json({
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      },
      records
    });
  } catch (error) {
    next(error);
  }
};

export const getRecord = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    
    const record = await prisma.financialRecord.findUnique({
      where: { id: id as string, isDeleted: false }
    });

    if (!record) {
      res.status(404).json({ error: 'Not Found', message: 'Record not found' });
      return;
    }

    res.status(200).json({ record });
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { amount, category, type, date, notes } = req.body;

    const record = await prisma.financialRecord.update({
      where: { id: id as string, isDeleted: false },
      data: {
        amount,
        category,
        type,
        date: date ? new Date(date) : undefined,
        notes
      }
    });

    res.status(200).json({ message: 'Record updated', record });
  } catch (error) {
    if ((error as any).code === 'P2025') {
       res.status(404).json({ error: 'Not Found', message: 'Record not found' });
       return;
    }
    next(error);
  }
};

export const deleteRecord = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    // Soft delete
    const record = await prisma.financialRecord.update({
      where: { id: id as string },
      data: { isDeleted: true }
    });

    res.status(200).json({ message: 'Record deleted', record });
  } catch (error) {
    if ((error as any).code === 'P2025') {
       res.status(404).json({ error: 'Not Found', message: 'Record not found' });
       return;
    }
    next(error);
  }
};
