import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Verify HS256 JWT strictly from the httpOnly 'token' cookie.
 * Never falls back to Authorization headers or localStorage tokens.
 */
export async function verifyToken(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        message: 'Authentication required. Please log in.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        message: 'Server authentication configuration is missing.',
      });
    }

    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    const user = await User.findById(decoded.userId).select('-passwordHash');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid session. Account no longer exists.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired authentication token.',
    });
  }
}
