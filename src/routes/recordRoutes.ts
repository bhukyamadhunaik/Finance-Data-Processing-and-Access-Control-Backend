import { Router } from 'express';
import { createRecord, listRecords, getRecord, updateRecord, deleteRecord } from '../controllers/recordController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validate';
import { createRecordSchema, updateRecordSchema, queryRecordSchema } from '../schemas/recordSchema';

const router = Router();

// All record routes require authentication
router.use(requireAuth);

// Read operations for ADMIN and ANALYST
router.get('/', requireRole(['ADMIN', 'ANALYST']), validateRequest(queryRecordSchema), listRecords);
router.get('/:id', requireRole(['ADMIN', 'ANALYST']), getRecord);

// Write operations for ADMIN only
router.post('/', requireRole(['ADMIN']), validateRequest(createRecordSchema), createRecord);
router.put('/:id', requireRole(['ADMIN']), validateRequest(updateRecordSchema), updateRecord);
router.delete('/:id', requireRole(['ADMIN']), deleteRecord);

export default router;
