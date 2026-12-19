import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import jobRoutes from './routes/job.routes.js';
import scanRoutes from './routes/scan.routes.js';

const app = express();

// Strict CORS configuration allowing httpOnly cookies from the React client
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Root status endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'CampusHire AI API',
    status: 'ok',
    health: '/api/health',
  });
});

// Public health endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Ensure database is connected for serverless invocations
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    return next();
  } catch (error) {
    return next(error);
  }
});

// Day 3 & Day 4 API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/scans', scanRoutes);

// 404 handler for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  void next;
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Resume file size exceeds the 5MB maximum limit.',
      });
    }
    return res.status(400).json({
      message: err.message || 'File upload error.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: 'Duplicate resource value already exists.',
    });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({
      message: err.message || 'Database validation error.',
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'Malformed JSON request body.',
    });
  }

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    message:
      statusCode === 500
        ? 'Internal server error.'
        : err.message || 'Request failed.',
  });
});

async function startServer() {
  try {
    await connectDB();
    const port = process.env.PORT || 5000;
    app.listen(port, () => {
      console.log(`CampusHire AI server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFilePath)) {
  startServer();
}

export default app;
