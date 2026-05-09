import { db } from '@/lib/prisma';
import { AppError } from '@/utils/response';

/**
 * Development-only service for managing users
 * Used for testing and development workflow
 */
export class DevService {
  async getAllUsers() {
    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        emailVerified: true,
        interestsCompleted: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users;
  }

  async deleteUser(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    await db.$transaction(async (tx) => {
      await tx.emailVerificationOTP.deleteMany({
        where: { userId },
      });

      await tx.refreshToken.deleteMany({
        where: { userId },
      });

      await tx.user.delete({
        where: { id: userId },
      });
    });

    return { message: 'User deleted successfully', user: { id: user.id, email: user.email } };
  }

  async getUser(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        emailVerified: true,
        interestsCompleted: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }
}

export const devService = new DevService();
