import bcrypt from 'bcryptjs';
import type { User } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../errors/AppError';
import type { LoginInput, RegisterInput } from '../validation/authSchemas';
import { signToken, type Role } from './tokenService';

const BCRYPT_ROUNDS = 10;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

const toPublicUser = (u: User): PublicUser => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role as Role,
});

const session = (user: User) => ({
  token: signToken({ userId: user.id, role: user.role as Role }),
  user: toPublicUser(user),
});

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw AppError.conflict('EMAIL_TAKEN', 'An account with this email already exists');

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
      role: 'USER', // Admins are created by the seed script, never self-registered.
    },
  });
  return session(user);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const valid = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  // One message for both failures, so login cannot reveal which emails exist.
  if (!user || !valid) throw AppError.unauthorized('Invalid email or password');
  return session(user);
}
