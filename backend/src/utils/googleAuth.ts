import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { config } from '@/config';
import { AppError } from '@/utils/response';

export interface GoogleUserInfo {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  emailVerified: boolean;
}

export class GoogleAuthService {
  private client: OAuth2Client;

  constructor() {
    this.client = new OAuth2Client(config.google.clientId);
  }

  async verifyToken(credential: string): Promise<GoogleUserInfo> {
    try {
      const ticket = await this.client.verifyIdToken({
        idToken: credential,
        audience: config.google.clientId,
      });

      const payload = ticket.getPayload();

      if (!payload) {
        throw new AppError('Invalid Google token: no payload', 401);
      }

      if (!payload.email) {
        throw new AppError('Invalid Google token: no email', 401);
      }

      return {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || 'User',
        avatarUrl: payload.picture || undefined,
        emailVerified: !!payload.email_verified,
      };
    } catch (error: any) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Google token verification failed:', error.message);
      throw new AppError('Invalid or expired Google token', 401);
    }
  }
}

export const googleAuthService = new GoogleAuthService();