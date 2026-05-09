import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from '@/config';
import { errorHandler } from '@/middleware/error';
import { db } from '@/lib/prisma';
import authRoutes from '@/modules/auth';
import usersRoutes from '@/modules/users';
import uploadsRoutes from '@/modules/uploads';
import devRoutes from '@/modules/dev';

const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production',
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// CORS configuration
app.use(
  cors({
    origin: config.server.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Request-Id'],
  })
);

// Rate limiting - general
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', generalLimiter);

// Health check with database connectivity
app.get('/api/health', async (req, res) => {
  const start = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - start;
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: { status: 'connected', latency: `${dbLatency}ms` },
      uptime: process.uptime(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: { status: 'disconnected' },
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/uploads', uploadsRoutes);
app.use('/api/dev', devRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  await db.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  await db.$disconnect();
  process.exit(0);
});

// Start server
const PORT = config.server.port;

const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  🚀 Festo Backend Server Running      ║
║  Port: ${PORT}                          ║
║  Environment: ${config.server.nodeEnv.padEnd(13)}     ║
║  Database: Connected                  ║
╚════════════════════════════════════════╝
  `);
});

export default app;
