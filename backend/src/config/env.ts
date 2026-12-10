/**
 * Central, typed access to environment configuration.
 * Values are read lazily so tests can set process.env before first use.
 */
export const env = {
  get jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured');
    return secret;
  },
  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN ?? '1d';
  },
  get port(): number {
    return Number(process.env.PORT ?? 4000);
  },
  get clientOrigin(): string {
    return process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
  },
};
