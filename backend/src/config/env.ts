/**
 * Central, typed access to environment configuration.
 * Values are read lazily so tests can set process.env before first use.
 */
export const env = {
  get jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured');
    // A short secret can be brute-forced offline from any token, which would let an attacker forge admin tokens.
    if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters (try: openssl rand -hex 32)');
    return secret;
  },
  /**
   * Token lifetime. jsonwebtoken reads a numeric *string* such as "3600" as milliseconds,
   * so plain numbers are converted to seconds; strings like "1d" or "12h" pass through.
   */
  get jwtExpiresIn(): string | number {
    const raw = (process.env.JWT_EXPIRES_IN ?? '1d').trim();
    return /^\d+$/.test(raw) ? Number(raw) : raw;
  },
  /** Login and register attempts allowed per client IP in each 15-minute window. */
  get authRateLimit(): number {
    return Number(process.env.AUTH_RATE_LIMIT ?? 20);
  },
  get port(): number {
    return Number(process.env.PORT ?? 4000);
  },
  get clientOrigin(): string {
    return process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
  },
};
