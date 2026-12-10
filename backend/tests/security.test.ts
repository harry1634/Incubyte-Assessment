import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/db/prisma';
import { signToken } from '../src/services/tokenService';
import { createUser } from './helpers';

/**
 * Hardening found by an external review (ChatGPT, see prompts/) and checked against the code.
 */
const app = createApp();
const secret = () => process.env.JWT_SECRET!;
const listEvents = (token: string) => request(app).get('/api/events').set('Authorization', `Bearer ${token}`);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('JWT verification is strict', () => {
  it('rejects a correctly signed token that has no expiry', async () => {
    const { user } = await createUser();
    const token = jwt.sign({ role: 'USER' }, secret(), { subject: user.id });
    expect((await listEvents(token)).status).toBe(401);
  });

  it('rejects a token signed with a different HMAC algorithm', async () => {
    const { user } = await createUser();
    const token = jwt.sign({ role: 'USER' }, secret(), { subject: user.id, expiresIn: '1h', algorithm: 'HS512' });
    expect((await listEvents(token)).status).toBe(401);
  });

  it('rejects an unknown role instead of quietly treating it as USER', async () => {
    const { user } = await createUser();
    const token = jwt.sign({ role: 'SUPERUSER' }, secret(), { subject: user.id, expiresIn: '1h' });
    expect((await listEvents(token)).status).toBe(401);
  });

  it('reads a numeric JWT_EXPIRES_IN as seconds, not milliseconds', () => {
    const previous = process.env.JWT_EXPIRES_IN;
    process.env.JWT_EXPIRES_IN = '3600';
    try {
      const { iat, exp } = jwt.decode(signToken({ userId: 'u1', role: 'USER' })) as jwt.JwtPayload;
      expect(exp! - iat!).toBe(3600);
    } finally {
      process.env.JWT_EXPIRES_IN = previous;
    }
  });

  it('refuses to sign with a short, guessable secret', () => {
    const previous = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'secret';
    try {
      expect(() => signToken({ userId: 'u1', role: 'USER' })).toThrow(/at least 32 characters/);
    } finally {
      process.env.JWT_SECRET = previous;
    }
  });
});

describe('login and registration hardening', () => {
  it('still runs a bcrypt comparison for an unknown email, so timing does not reveal which emails exist', async () => {
    const compare = vi.spyOn(bcrypt, 'compare');
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(compare).toHaveBeenCalledTimes(1);
  });

  it('rejects passwords longer than the 72 bytes bcrypt actually uses', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Long', email: 'long@example.com', password: '😀'.repeat(19) }); // 19 chars, 76 bytes
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('answers 409, not 500, when the same email registers twice at the same moment', async () => {
    const body = { name: 'Twin', email: 'twin@example.com', password: 'Secret@123' };
    const results = await Promise.all([1, 2, 3].map(() => request(app).post('/api/auth/register').send(body)));

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    for (const r of results.filter((r) => r.status !== 201)) {
      expect(r.status).toBe(409);
      expect(r.body.error.code).toBe('EMAIL_TAKEN');
    }
    expect(await prisma.user.count({ where: { email: 'twin@example.com' } })).toBe(1);
  });

  it('rate-limits repeated login attempts and marks auth responses as uncacheable', async () => {
    const limited = createApp({ authRateLimit: 3 });
    const attempt = () => request(limited).post('/api/auth/login').send({ email: 'x@example.com', password: 'wrong-pass' });

    const first = await attempt();
    expect(first.status).toBe(401);
    expect(first.headers['cache-control']).toBe('no-store');
    await attempt();
    await attempt();
    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});
