import { db } from '@/lib/prisma';
import { hashPassword, comparePassword } from '@/utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '@/utils/jwt';
import { generateOTP, getOTPExpiry } from '@/utils/otp';
import { AppError } from '@/utils/response';
import { config } from '@/config';
import { sendOTPEmail } from '@/utils/email';
import { googleAuthService } from '@/utils/googleAuth';

export class AuthService {
  async signup(email: string, password: string, name: string) {
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const hashedPassword = await hashPassword(password);

    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    });

    const otp = generateOTP();
    const expiresAt = getOTPExpiry(config.otp.expiryMinutes);

    await db.emailVerificationOTP.create({
      data: {
        userId: user.id,
        email: user.email,
        code: otp,
        expiresAt,
      },
    });

    // Send OTP via email
    try {
      await sendOTPEmail(email, otp, name);
      console.log(`✅ OTP email sent to ${email}`);
    } catch (error) {
      console.error(`❌ Failed to send OTP email to ${email}:`, error);
      // For development: also log to console so testing isn't blocked
      console.log(`[DEV FALLBACK] OTP for ${email}: ${otp}`);
    }

    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      message: 'User created. Check email for OTP verification.',
    };
  }

  async login(email: string, password: string) {
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user || !user.password) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.emailVerified) {
      throw new AppError('Please verify your email first', 403);
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    await db.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
     });

     return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,

        avatar: user.avatar,
        avatarUrl: user.avatarUrl,
        googleAvatarUrl: user.googleAvatarUrl,
        city: user.city,
        college: user.college,
        branch: user.branch,
        graduationYear: user.graduationYear,
        phone: user.phone,
        interests: user.interests,
        bio: user.bio,
        emailVerified: user.emailVerified,
        interestsCompleted: user.interestsCompleted,
        avatarCompleted: user.avatarCompleted,
        bioCompleted: user.bioCompleted,
        collegeCompleted: user.collegeCompleted,
 
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      accessToken,
      refreshToken,
    };
  }

  async verifyOTP(email: string, code: string) {
    const otp = await db.emailVerificationOTP.findFirst({
      where: { email },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) {
      throw new AppError('Invalid OTP', 400);
    }

    if (otp.expiresAt < new Date()) {
      throw new AppError('OTP has expired. Request a new one', 400);
    }

    if (otp.code !== code) {
      throw new AppError('Invalid OTP', 400);
    }

    const user = await db.user.update({
      where: { id: otp.userId },
      data: { emailVerified: true },
    });

    await db.emailVerificationOTP.delete({ where: { id: otp.id } });

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    await db.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
     });

     return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,

        avatar: user.avatar,
        avatarUrl: user.avatarUrl,
        googleAvatarUrl: user.googleAvatarUrl,
        city: user.city,
        college: user.college,
        branch: user.branch,
        graduationYear: user.graduationYear,
        phone: user.phone,
        interests: user.interests,
        bio: user.bio,
        emailVerified: user.emailVerified,
        interestsCompleted: user.interestsCompleted,
        avatarCompleted: user.avatarCompleted,
        bioCompleted: user.bioCompleted,
        collegeCompleted: user.collegeCompleted,
 
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      accessToken,
      refreshToken,
    };
  }

  async resendOTP(email: string) {
    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.emailVerified) {
      throw new AppError('Email is already verified', 400);
    }

    const recentOTP = await db.emailVerificationOTP.findFirst({
      where: { email },
      orderBy: { createdAt: 'desc' },
    });

    if (recentOTP) {
      const secondsSinceCreation = Math.floor((Date.now() - recentOTP.createdAt.getTime()) / 1000);
      if (secondsSinceCreation < config.otp.resendCooldownSeconds) {
        throw new AppError(
          `Please wait ${config.otp.resendCooldownSeconds - secondsSinceCreation} seconds before requesting a new OTP`,
          429
        );
      }

      await db.emailVerificationOTP.deleteMany({
        where: { userId: user.id },
      });
    }

    const otp = generateOTP();
    const expiresAt = getOTPExpiry(config.otp.expiryMinutes);

    await db.emailVerificationOTP.create({
      data: {
        userId: user.id,
        email: user.email,
        code: otp,
        expiresAt,
      },
    });

    // Send OTP via email
    try {
      await sendOTPEmail(email, otp, user.name);
      console.log(`✅ OTP email resent to ${email}`);
    } catch (error) {
      console.error(`❌ Failed to resend OTP email to ${email}:`, error);
      // For development: also log to console so testing isn't blocked
      console.log(`[DEV FALLBACK] OTP for ${email}: ${otp}`);
    }

    return { message: 'OTP sent to your email' };
  }

  async refreshAccessToken(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);

    if (!payload) {
      throw new AppError('Invalid refresh token', 401);
    }

    const tokenRecord = await db.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      throw new AppError('Refresh token expired', 401);
    }

    // Generate new tokens
    const accessToken = generateAccessToken({
      userId: payload.userId,
      email: payload.email,
    });

    // Generate new refresh token for token rotation
    const newRefreshToken = generateRefreshToken({
      userId: payload.userId,
      email: payload.email,
    });

    // Delete old refresh token and create new one
    await db.refreshToken.delete({
      where: { token: refreshToken },
    });

    await db.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: payload.userId,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await db.refreshToken.deleteMany({
        where: {
          userId,
          token: refreshToken,
        },
      }).catch(() => {});
    } else {
      await db.refreshToken.deleteMany({
        where: { userId },
      });
    }

    return { message: 'Logged out successfully' };
  }

  async loginWithGoogle(credential: string) {
    const googleUser = await googleAuthService.verifyToken(credential);

    let user = await db.user.findFirst({
      where: {
        OR: [{ googleId: googleUser.googleId }, { email: googleUser.email }],
      },
    });

    let isNewUser = false;

    if (!user) {
      user = await db.user.create({
        data: {
          googleId: googleUser.googleId,
          email: googleUser.email,
          name: googleUser.name,
          googleEmail: googleUser.email,
          googleAvatarUrl: googleUser.avatarUrl,
          emailVerified: true,
        },
      });
      isNewUser = true;
    } else if (!user.googleId) {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          googleId: googleUser.googleId,
          googleEmail: googleUser.email,
          googleAvatarUrl: googleUser.avatarUrl,
          avatarUrl: googleUser.avatarUrl || user.avatarUrl,
          emailVerified: true,
        },
      });
    } else if (googleUser.avatarUrl && !user.avatarUrl) {
      user = await db.user.update({
        where: { id: user.id },
        data: {
          avatarUrl: googleUser.avatarUrl,
          googleAvatarUrl: googleUser.avatarUrl,
        },
      });
    }

    const hasCompletedOnboarding = !isNewUser && (user.city && user.interests.length > 0);

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    await db.refreshToken.deleteMany({
      where: { userId: user.id },
    });

    await db.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      isNewUser,
      needsOnboarding: isNewUser || !hasCompletedOnboarding,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,

        avatar: user.avatar,
        avatarUrl: user.avatarUrl,
        googleAvatarUrl: user.googleAvatarUrl,
        city: user.city,
        college: user.college,
        branch: user.branch,
        graduationYear: user.graduationYear,
        phone: user.phone,
        interests: user.interests,
        bio: user.bio,
        emailVerified: user.emailVerified,
        interestsCompleted: user.interestsCompleted,
        avatarCompleted: user.avatarCompleted,
        bioCompleted: user.bioCompleted,
        collegeCompleted: user.collegeCompleted,
 
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      accessToken,
      refreshToken,
    };
  }

  async getUserById(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      avatar: user.avatar,
      avatarUrl: user.avatarUrl,
      googleAvatarUrl: user.googleAvatarUrl,
      city: user.city,
      college: user.college,
      branch: user.branch,
      graduationYear: user.graduationYear,
      phone: user.phone,
      interests: user.interests,
      bio: user.bio,
      emailVerified: user.emailVerified,
      googleId: user.googleId,
      interestsCompleted: user.interestsCompleted,
      avatarCompleted: user.avatarCompleted,
      bioCompleted: user.bioCompleted,
      collegeCompleted: user.collegeCompleted,
      usernameCompleted: user.usernameCompleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async setPassword(userId: string, password: string) {
    const hashedPassword = await hashPassword(password);

    const user = await db.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      avatar: user.avatar,
      avatarUrl: user.avatarUrl,
      googleAvatarUrl: user.googleAvatarUrl,
      city: user.city,
      college: user.college,
      branch: user.branch,
      graduationYear: user.graduationYear,
      phone: user.phone,
      interests: user.interests,
      bio: user.bio,
      emailVerified: user.emailVerified,
      googleId: user.googleId,
      interestsCompleted: user.interestsCompleted,
      avatarCompleted: user.avatarCompleted,
      bioCompleted: user.bioCompleted,
      collegeCompleted: user.collegeCompleted,
      usernameCompleted: user.usernameCompleted,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export const authService = new AuthService();
