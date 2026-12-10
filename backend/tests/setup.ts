import { afterAll, beforeEach } from 'vitest';

// SQLite has a single writer; one pooled connection makes transactions queue instead of lock-timeout.
process.env.DATABASE_URL = 'file:./test.db?connection_limit=1';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-chars-long';
process.env.AUTH_RATE_LIMIT = '10000';
process.env.JWT_EXPIRES_IN = '1h';

const { prisma } = await import('../src/db/prisma');

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
