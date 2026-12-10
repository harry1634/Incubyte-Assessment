import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError';
import { verifyToken, type AuthClaims } from '../services/tokenService';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AuthClaims;
  }
}

/** Requires a valid `Authorization: Bearer <jwt>` header and exposes its claims as req.auth. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const claims = scheme === 'Bearer' && token ? verifyToken(token) : null;
  if (!claims) return next(AppError.unauthorized('Please log in to continue'));
  req.auth = claims;
  next();
};

/** Must run after requireAuth. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== 'ADMIN') return next(AppError.forbidden('Only admins can do this'));
  next();
};
