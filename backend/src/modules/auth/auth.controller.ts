import { Request, Response } from 'express';
import { authService } from './auth.service';
import { signupSchema, loginSchema, otpVerifySchema, otpResendSchema, refreshTokenSchema } from '@/utils/validation';
import { successResponse, errorResponse, AppError } from '@/utils/response';
import { AuthRequest } from '@/middleware/auth';

export class AuthController {
  async signup(req: Request, res: Response) {
    try {
      const validatedData = signupSchema.parse(req.body);

      const result = await authService.signup(
        validatedData.email,
        validatedData.password,
        validatedData.name
      );

      res.status(201).json(
        successResponse('User created. Check email for OTP verification.', result)
      );
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof Error) {
        res.status(400).json(errorResponse('Validation error', error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validatedData = loginSchema.parse(req.body);

      const result = await authService.login(
        validatedData.email,
        validatedData.password
      );

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json(successResponse('Login successful', result));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async verifyOTP(req: Request, res: Response) {
    try {
      const validatedData = otpVerifySchema.parse(req.body);

      const result = await authService.verifyOTP(
        validatedData.email,
        validatedData.code
      );

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json(successResponse('Email verified successfully', result));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async resendOTP(req: Request, res: Response) {
    try {
      const validatedData = otpResendSchema.parse(req.body);

      const result = await authService.resendOTP(validatedData.email);

      res.json(successResponse(result.message));
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async refreshAccessToken(req: Request, res: Response) {
    try {
      // Get refresh token from httpOnly cookie (browser sends it automatically)
      const refreshToken = req.cookies?.refreshToken;
      
      if (!refreshToken) {
        return res.status(401).json(errorResponse('Refresh token not found in cookies'));
      }

      const result = await authService.refreshAccessToken(refreshToken);

      // Set new refresh token in httpOnly cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json(successResponse('Access token refreshed', { accessToken: result.accessToken }));
    } catch (error) {
      console.error('Refresh token error:', error);
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof Error) {
        res.status(400).json(errorResponse('Validation error', error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }

  async logout(req: AuthRequest, res: Response) {
    try {
      const refreshToken = req.body.refreshToken || req.cookies.refreshToken;

      if (req.user) {
        await authService.logout(req.user.userId, refreshToken);
      }

      res.clearCookie('refreshToken');
      res.json(successResponse('Logged out successfully'));
    } catch (error) {
      res.status(500).json(errorResponse('Internal server error'));
    }
  }

  async googleCallback(req: Request, res: Response) {
    try {
      const { credential } = req.body;

      if (!credential) {
        return res.status(400).json(errorResponse('Missing credential token'));
      }

      const result = await authService.loginWithGoogle(credential);

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });

      res.json(successResponse('Google login successful', result));
    } catch (error) {
      console.error('Google OAuth error:', error);
      if (error instanceof AppError) {
        res.status(error.statusCode).json(errorResponse(error.message));
      } else if (error instanceof Error) {
        res.status(500).json(errorResponse('Internal server error', error.message));
      } else {
        res.status(500).json(errorResponse('Internal server error'));
      }
    }
  }



    async getMe(req: AuthRequest, res: Response) {
      try {
        const userId = req.user?.userId;
        if (!userId) {
          return res.status(401).json(errorResponse('Unauthorized'));
        }

        const result = await authService.getUserById(userId);

        res.json(successResponse('User retrieved', result));
      } catch (error) {
        console.error('Get user error:', error);
        if (error instanceof AppError) {
          res.status(error.statusCode).json(errorResponse(error.message));
        } else {
          res.status(500).json(errorResponse('Internal server error'));
        }
      }
    }

    async setPassword(req: AuthRequest, res: Response) {
      try {
        const { password } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
          return res.status(401).json(errorResponse('Unauthorized'));
        }

        if (!password || password.length < 8) {
          return res.status(400).json(errorResponse('Password must be at least 8 characters'));
        }

        const result = await authService.setPassword(userId, password);

        res.json(successResponse('Password set successfully', result));
      } catch (error) {
        console.error('Set password error:', error);
        if (error instanceof AppError) {
          res.status(error.statusCode).json(errorResponse(error.message));
        } else {
          res.status(500).json(errorResponse('Internal server error'));
        }
      }
    }
  }

  export const authController = new AuthController();
