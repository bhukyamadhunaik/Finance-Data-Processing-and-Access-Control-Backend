import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

const prisma = new PrismaClient();

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter: any = {};
    if (startDate) dateFilter.gte = new Date(startDate as string);
    if (endDate) dateFilter.lte = new Date(endDate as string);

    const whereBase: any = { isDeleted: false };
    if (Object.keys(dateFilter).length > 0) {
      whereBase.date = dateFilter;
    }

    // Since SQLite with Prisma doesn't perfectly support grouped aggregations in a single query sometimes,
    // we'll fetch aggregations safely using groupBy and sum.

    // 1. Total Income and Expenses
    const aggregations = await prisma.financialRecord.groupBy({
      by: ['type'],
      where: whereBase,
      _sum: {
        amount: true
      }
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    aggregations.forEach((agg: any) => {
      if (agg.type === 'INCOME') totalIncome = agg._sum.amount || 0;
      if (agg.type === 'EXPENSE') totalExpenses = agg._sum.amount || 0;
    });

    const netBalance = totalIncome - totalExpenses;

    // 2. Category wise totals
    const categoryAggregations = await prisma.financialRecord.groupBy({
      by: ['category'],
      where: whereBase,
      _sum: {
        amount: true
      }
    });

    const categoryBreakdown = categoryAggregations.map((agg: any) => ({
      category: agg.category,
      total: agg._sum.amount || 0
    }));

    // 3. Recent activity (last 5 records)
    const recentActivity = await prisma.financialRecord.findMany({
      where: whereBase,
      orderBy: { date: 'desc' },
      take: 5
    });

    // 4. Monthly trends
    const allRecordsForTrends = await prisma.financialRecord.findMany({
      where: whereBase,
      select: { amount: true, type: true, date: true }
    });

    const monthlyTrendsMap: Record<string, { income: number; expenses: number }> = {};
    for (const record of allRecordsForTrends) {
      const monthKey = record.date.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyTrendsMap[monthKey]) {
        monthlyTrendsMap[monthKey] = { income: 0, expenses: 0 };
      }
      if (record.type === 'INCOME') {
        monthlyTrendsMap[monthKey].income += record.amount;
      } else {
        monthlyTrendsMap[monthKey].expenses += record.amount;
      }
    }

    const monthlyTrends = Object.entries(monthlyTrendsMap)
      .map(([month, totals]) => ({ month, ...totals }))
      .sort((a, b) => a.month.localeCompare(b.month));

    res.status(200).json({
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
      },
      categoryBreakdown,
      recentActivity,
      monthlyTrends
    });
  } catch (error) {
    next(error);
  }
};
