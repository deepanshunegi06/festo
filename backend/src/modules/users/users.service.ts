import { db } from '@/lib/prisma';
import { AppError } from '@/utils/response';

export interface UpdateProfileData {
  city?: string;
  college?: string;
  branch?: string;
  graduationYear?: number;
  phone?: string;
  interests?: string[];
  bio?: string;
  avatarUrl?: string;
  cloudinaryPublicId?: string;
}

export class UsersService {
  async getProfile(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        avatarUrl: true,
        cloudinaryPublicId: true,
        city: true,
        college: true,
        branch: true,
        graduationYear: true,
        phone: true,
        interests: true,
        bio: true,
        emailVerified: true,
        googleId: true,
        interestsCompleted: true,
        avatarCompleted: true,
        bioCompleted: true,
        collegeCompleted: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async updateProfile(userId: string, data: UpdateProfileData) {
    const completionUpdates: any = {};

    if (data.bio !== undefined) {
      completionUpdates.bioCompleted = data.bio.trim().length > 0;
    }

    if (data.college !== undefined) {
      completionUpdates.collegeCompleted = data.college.trim().length > 0;
    }

    if (data.interests !== undefined) {
      completionUpdates.interestsCompleted = data.interests.length > 0;
    }

    if (data.avatarUrl !== undefined) {
      completionUpdates.avatarCompleted = data.avatarUrl.trim().length > 0;
    }

    const user = await db.user.update({
      where: { id: userId },
      data: {
        city: data.city,
        college: data.college,
        branch: data.branch,
        graduationYear: data.graduationYear,
        phone: data.phone,
        interests: data.interests,
        bio: data.bio,
        avatarUrl: data.avatarUrl,
        cloudinaryPublicId: data.cloudinaryPublicId,
        avatar: data.avatarUrl || undefined,
        ...completionUpdates,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        avatarUrl: true,
        cloudinaryPublicId: true,
        city: true,
        college: true,
        branch: true,
        graduationYear: true,
        phone: true,
        interests: true,
        bio: true,
        emailVerified: true,
        interestsCompleted: true,
        avatarCompleted: true,
        bioCompleted: true,
        collegeCompleted: true,
      },
    });

    return user;
  }

  async updateAvatar(userId: string, avatarUrl: string, cloudinaryPublicId?: string) {
    const user = await db.user.update({
      where: { id: userId },
      data: {
        avatar: avatarUrl,
        avatarUrl,
        cloudinaryPublicId,
        avatarCompleted: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        avatarUrl: true,
        cloudinaryPublicId: true,
        avatarCompleted: true,
      },
    });

    return user;
  }

  async completeInterests(userId: string, interests: string[]) {
    const user = await db.user.update({
      where: { id: userId },
      data: {
        interests,
        interestsCompleted: true,
      },
      select: {
        id: true,
        interests: true,
        interestsCompleted: true,
      },
    });

    return user;
  }

  async saveCollege(userId: string, data: { college?: string; branch?: string; graduationYear?: number }) {
    const user = await db.user.update({
      where: { id: userId },
      data: {
        college: data.college,
        branch: data.branch,
        graduationYear: data.graduationYear,
        collegeCompleted: !!(data.college && data.college.trim().length > 0),
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        avatarUrl: true,
        city: true,
        college: true,
        branch: true,
        graduationYear: true,
        phone: true,
        interests: true,
        bio: true,
        emailVerified: true,
        interestsCompleted: true,
        avatarCompleted: true,
        bioCompleted: true,
        collegeCompleted: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }
}

export const usersService = new UsersService();
