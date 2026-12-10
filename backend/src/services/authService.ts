import bcrypt from 'bcryptjs';
import { Prisma, type User } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../errors/AppError';
import type { LoginInput, RegisterInput } from '../validation/authSchemas';
import { signToken, type Role } from './tokenService';

const BCRYPT_ROUNDS = 10;

/** Compared against when the email is unknown, so a failed login costs the same either way. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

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
  const emailTaken = () => AppError.conflict('EMAIL_TAKEN', 'An account with this email already exists');
  if (await prisma.user.findUnique({ where: { email: input.email } })) throw emailTaken();

  try {
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
        role: 'USER', // Admins are created by the seed script, never self-registered.
      },
    });
    return session(user);
  } catch (err) {
    // Two sign-ups for the same email at once: the unique index lets only one through.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw emailTaken();
    throw err;
  }
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Always run bcrypt, so an unknown email is not answered faster than a wrong password.
  const valid = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  // One message for both failures, so login cannot reveal which emails exist.
  if (!user || !valid) throw AppError.unauthorized('Invalid email or password');
  return session(user);
}
