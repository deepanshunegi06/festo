import { Response, Request } from 'express';
import { devService } from './dev.service';
import { successResponse, errorResponse, AppError } from '@/utils/response';

/**
 * Development-only controller
 * These endpoints are ONLY available in development mode
 */
export class DevController {
  async getAllUsers(req: Request, res: Response) {
    try {
      const users = await devService.getAllUsers();
      res.json(successResponse('Users retrieved successfully', users));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async deleteUser(req: Request, res: Response) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json(errorResponse('User ID is required'));
      }

      const result = await devService.deleteUser(userId);
      res.json(successResponse('User deleted successfully', result.user));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }
}

export const devController = new DevController();
