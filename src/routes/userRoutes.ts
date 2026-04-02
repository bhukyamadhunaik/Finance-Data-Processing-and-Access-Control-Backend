import { Router } from 'express';
import { createUser, listUsers, updateUserRole, updateUserStatus } from '../controllers/userController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';
import { validateRequest } from '../middleware/validate';
import { createUserSchema, updateUserRoleSchema, updateUserStatusSchema } from '../schemas/userSchema';

const router = Router();

// Only ADMIN can manage users
router.use(requireAuth, requireRole(['ADMIN']));

router.post('/', validateRequest(createUserSchema), createUser);
router.get('/', listUsers);
router.put('/:id/role', validateRequest(updateUserRoleSchema), updateUserRole);
router.put('/:id/status', validateRequest(updateUserStatusSchema), updateUserStatus);

export default router;
