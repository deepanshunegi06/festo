import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware } from '@/middleware/auth';

const router = Router();

// Public routes
router.post('/signup', authController.signup.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/verify-otp', authController.verifyOTP.bind(authController));
router.post('/resend-otp', authController.resendOTP.bind(authController));
router.post('/refresh', authController.refreshAccessToken.bind(authController));
router.post('/google', authController.googleCallback.bind(authController));

// Protected routes
router.get('/me', authMiddleware, authController.getMe.bind(authController));
router.post('/logout', authMiddleware, authController.logout.bind(authController));
router.post('/set-password', authMiddleware, authController.setPassword.bind(authController));

export default router;
