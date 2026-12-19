import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const SALT_ROUNDS = 10;
const TOKEN_COOKIE_NAME = 'token';
const OAUTH_STATE_COOKIE_NAME = 'oauth_state';
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes

function getCookieOptions(maxAge = TOKEN_MAX_AGE_MS) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  };
}

function getClientUrl() {
  return (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

function getGoogleCallbackUrl(req) {
  if (process.env.GOOGLE_CALLBACK_URL) {
    return process.env.GOOGLE_CALLBACK_URL;
  }
  return `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
}

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function signAuthToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    secret,
    { algorithm: 'HS256', expiresIn: '7d' }
  );
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * POST /api/auth/register
 * Register a new student account, issue httpOnly JWT cookie, and return sanitized profile.
 */
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      name,
      email,
      passwordHash,
      authProvider: 'local',
      role: 'student',
    });

    const token = signAuthToken(user);
    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());

    return res.status(201).json({
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticate credentials, issue httpOnly JWT cookie, and return sanitized profile.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please continue with Google.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = signAuthToken(user);
    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/google
 * Initiate Google OAuth 2.0 Authorization Code flow with CSRF state cookie.
 */
export function googleAuthRedirect(req, res) {
  const clientUrl = getClientUrl();
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/login?error=google_not_configured`);
  }

  const state = crypto.randomBytes(24).toString('hex');
  res.cookie(
    OAUTH_STATE_COOKIE_NAME,
    state,
    getCookieOptions(OAUTH_STATE_MAX_AGE_MS)
  );

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleCallbackUrl(req),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  return res.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
}

/**
 * GET /api/auth/google/callback
 * Exchange Google OAuth code, verify email, upsert User, and set httpOnly JWT cookie.
 */
export async function googleAuthCallback(req, res) {
  const clientUrl = getClientUrl();
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const storedState = req.cookies?.[OAUTH_STATE_COOKIE_NAME];

  res.clearCookie(OAUTH_STATE_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  if (req.query.error) {
    return res.redirect(`${clientUrl}/login?error=google_cancelled`);
  }

  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/login?error=google_not_configured`);
  }

  const { code, state } = req.query;
  if (!code || !state || !safeEqual(String(state), String(storedState || ''))) {
    return res.redirect(`${clientUrl}/login?error=google_state_mismatch`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getGoogleCallbackUrl(req),
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return res.redirect(`${clientUrl}/login?error=google_failed`);
    }

    const tokenPayload = await tokenRes.json();
    if (!tokenPayload.access_token) {
      return res.redirect(`${clientUrl}/login?error=google_failed`);
    }

    const userInfoRes = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: { Authorization: `Bearer ${tokenPayload.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      return res.redirect(`${clientUrl}/login?error=google_failed`);
    }

    const profile = await userInfoRes.json();
    if (!profile?.email || profile.email_verified !== true) {
      return res.redirect(`${clientUrl}/login?error=google_unverified_email`);
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      if (!user.googleId && profile.sub) {
        user.googleId = profile.sub;
        await user.save();
      }
    } else {
      user = await User.create({
        name: profile.name?.trim() || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        authProvider: 'google',
        googleId: profile.sub,
        role: 'student',
      });
    }

    const token = signAuthToken(user);
    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());

    const destination = user.role === 'admin' ? '/admin' : '/student';
    return res.redirect(`${clientUrl}${destination}`);
  } catch {
    return res.redirect(`${clientUrl}/login?error=google_failed`);
  }
}

/**
 * POST /api/auth/logout
 * Clear the httpOnly JWT cookie.
 */
export function logout(req, res) {
  res.clearCookie(TOKEN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  return res.status(200).json({
    message: 'Logged out successfully.',
  });
}

/**
 * GET /api/auth/me
 * Return the currently authenticated user attached by verifyToken.
 */
export function getMe(req, res) {
  return res.status(200).json({
    user: sanitizeUser(req.user),
  });
}
