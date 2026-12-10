import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type Role = 'USER' | 'ADMIN';
export interface AuthClaims {
  userId: string;
  role: Role;
}

export function signToken({ userId, role }: AuthClaims): string {
  return jwt.sign({ role }, env.jwtSecret, {
    subject: userId,
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

/** Returns the claims, or null when the token is missing, malformed, tampered with or expired. */
export function verifyToken(token: string): AuthClaims | null {
  try {
    const payload = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
    if (typeof payload.sub !== 'string') return null;
    return { userId: payload.sub, role: payload.role === 'ADMIN' ? 'ADMIN' : 'USER' };
  } catch {
    return null;
  }
}
