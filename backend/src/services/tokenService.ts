import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type Role = 'USER' | 'ADMIN';
export interface AuthClaims {
  userId: string;
  role: Role;
}

/** Pinned on both sides, so a token signed any other way is never accepted. */
const ALGORITHM = 'HS256';

export function signToken({ userId, role }: AuthClaims): string {
  return jwt.sign({ role }, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: userId,
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

/**
 * Returns the claims, or null when the token is missing, malformed, tampered with or expired.
 * Claims are checked strictly: a token we did not issue in exactly this shape is rejected
 * rather than quietly read as a USER.
 */
export function verifyToken(token: string): AuthClaims | null {
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });
    if (
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      (payload.role !== 'USER' && payload.role !== 'ADMIN')
    ) {
      return null;
    }
    return { userId: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
