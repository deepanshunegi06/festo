import { Router, Request, Response } from 'express';
import { devController } from './dev.controller';
import { config } from '@/config';

const router = Router();

/**
 * Development-only middleware
 * Blocks all dev routes in production
 */
function devOnlyMiddleware(req: Request, res: Response, next: Function) {
  if (config.server.nodeEnv !== 'development') {
    return res.status(403).json({
      success: false,
      message: '❌ Development tools are not available in production',
    });
  }
  next();
}

// Apply dev-only middleware to all routes in this router
router.use(devOnlyMiddleware);

// Dev routes
router.get('/users', devController.getAllUsers.bind(devController));
router.delete('/users/:userId', devController.deleteUser.bind(devController));

// Health check for dev tools
router.get('/status', (req, res) => {
  res.json({
    success: true,
    message: '✅ Development tools are available',
    environment: config.server.nodeEnv,
  });
});

export default router;
