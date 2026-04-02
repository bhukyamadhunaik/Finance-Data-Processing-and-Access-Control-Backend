import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Dashboard stats available to ADMIN, ANALYST, and VIEWER
router.use(requireAuth);
router.get('/summary', requireRole(['ADMIN', 'ANALYST', 'VIEWER']), getDashboardSummary);

export default router;
