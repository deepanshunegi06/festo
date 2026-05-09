import { Response } from 'express';
import { usersService } from './users.service';
import { successResponse, errorResponse, AppError } from '@/utils/response';
import { AuthRequest } from '@/middleware/auth';
import { z } from 'zod';

const updateProfileSchema = z.object({
  city: z.string().optional(),
  college: z.string().optional(),
  branch: z.string().optional(),
  graduationYear: z.number().int().min(2000).max(2100).optional(),
  phone: z.string().optional(),
  interests: z.array(z.string()).optional(),
  bio: z.string().optional(),
});

const saveInterestsSchema = z.object({
  interests: z.array(z.string().min(1)).min(1),
});
const saveCollegeSchema = z.object({
  college: z.string().optional(),
  branch: z.string().optional(),
  graduationYear: z.number().int().min(2000).max(2100).optional(),
});

export class UsersController {
  async getProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      const profile = await usersService.getProfile(req.user.userId);

      res.json(successResponse('Profile retrieved successfully', profile));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async updateProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      const validatedData = updateProfileSchema.parse(req.body);

      const profile = await usersService.updateProfile(req.user.userId, validatedData);

      res.json(successResponse('Profile updated successfully', profile));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof z.ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async saveInterests(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      const validatedData = saveInterestsSchema.parse(req.body);

      const result = await usersService.completeInterests(req.user.userId, validatedData.interests);

      res.json(successResponse('Interests saved successfully', result));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof z.ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }


  async saveCollege(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json(errorResponse('Unauthorized'));
      }

      const validatedData = saveCollegeSchema.parse(req.body);

      const result = await usersService.saveCollege(req.user.userId, validatedData);

      res.json(successResponse('College details saved successfully', result));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof z.ZodError) {
        res.status(400).json(errorResponse('Validation error', error.errors[0].message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }
}

export const usersController = new UsersController();
