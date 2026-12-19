import { Router } from 'express';
import {
  getMe,
  googleAuthCallback,
  googleAuthRedirect,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', verifyToken, getMe);

// Google OAuth 2.0 routes
router.get('/google', googleAuthRedirect);
router.get('/google/callback', googleAuthCallback);

export default router;
