import { Router } from 'express';
import { usersController } from './users.controller';
import { authMiddleware } from '@/middleware/auth';

const router = Router();

// All routes are protected
router.get('/profile', authMiddleware, usersController.getProfile.bind(usersController));
router.put('/profile', authMiddleware, usersController.updateProfile.bind(usersController));
router.post('/interests', authMiddleware, usersController.saveInterests.bind(usersController));
router.post('/college', authMiddleware, usersController.saveCollege.bind(usersController));

export default router;
