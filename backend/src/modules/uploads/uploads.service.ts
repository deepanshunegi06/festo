import { v2 as cloudinary } from 'cloudinary';
import { config } from '@/config';
import { AppError } from '@/utils/response';
import { usersService } from '@/modules/users/users.service';

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export class UploadsService {
  async uploadAvatar(userId: string, fileBuffer: Buffer, mimeType: string) {
    // Validate file type
    const extension = mimeType.split('/')[1];

    if (!ALLOWED_FORMATS.includes(extension)) {
      throw new AppError('Invalid file type. Allowed: jpg, jpeg, png, webp', 400);
    }

    if (fileBuffer.length > MAX_FILE_SIZE) {
      throw new AppError('File size exceeds 5MB limit', 400);
    }

    try {
      // Upload to Cloudinary
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'passport/avatars',
            public_id: `user_${userId}`,
            overwrite: true,
            resource_type: 'auto',
            quality: 'auto',
            transformation: [
              { width: 400, height: 400, crop: 'fill', gravity: 'face' },
            ],
          },
          (error: any, result: any) => {
            if (error) reject(error);
            else resolve(result);
          }
        );

        stream.end(fileBuffer);
      });

      const uploadResult = result as any;
      const avatarUrl = uploadResult.secure_url;
      const cloudinaryPublicId = uploadResult.public_id;

      // Update user avatar in database
      await usersService.updateAvatar(userId, avatarUrl, cloudinaryPublicId);

      return {
        avatarUrl,
        cloudinaryPublicId,
      };
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw new AppError('Failed to upload avatar', 500);
    }
  }

  async deleteAvatar(userId: string) {
    try {
      await cloudinary.uploader.destroy(`passport/avatars/user_${userId}`);
      return { message: 'Avatar deleted successfully' };
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      throw new AppError('Failed to delete avatar', 500);
    }
  }
}

export const uploadsService = new UploadsService();
