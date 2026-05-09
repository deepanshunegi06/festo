import { Response } from 'express';
import { uploadsService } from './uploads.service';
import { successResponse, errorResponse, AppError } from '@/utils/response';
import { AuthRequest } from '@/middleware/auth';

export class UploadsController {
  async uploadAvatar(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      if (!req.file) {
        return res.status(400).json(errorResponse('No file provided'));
      }

      const result = await uploadsService.uploadAvatar(
        req.user.userId,
        req.file.buffer,
        req.file.mimetype
      );

      res.json(successResponse('Avatar uploaded successfully', result));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async deleteAvatar(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      const result = await uploadsService.deleteAvatar(req.user.userId);

      res.json(successResponse(result.message));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }
}

export const uploadsController = new UploadsController();
