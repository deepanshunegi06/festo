import { Router } from 'express';
import { uploadsController } from './uploads.controller';
import { authMiddleware } from '@/middleware/auth';
import multer from 'multer';

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

const router = Router();

// Protected routes
router.post(
  '/avatar',
  authMiddleware,
  upload.single('avatar'),
  uploadsController.uploadAvatar.bind(uploadsController)
);

router.delete(
  '/avatar',
  authMiddleware,
  uploadsController.deleteAvatar.bind(uploadsController)
);

export default router;
