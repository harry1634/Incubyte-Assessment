/**
 * Seeds an admin account and a set of upcoming demo events.
 * Safe to run repeatedly: users and events are upserted by email / code.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const inDays = (days: number, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const events = [
  { code: 'NEON-NIGHTS', name: 'Neon Nights Live', venue: 'Skyline Arena, Mumbai', category: 'concert', dateTime: inDays(6, 20), price: 1499, seats: 250, description: 'A synthwave and electronic showcase under a 360° light rig.' },
  { code: 'DEVSUMMIT-27', name: 'DevSummit 2027', venue: 'HICC, Hyderabad', category: 'conference', dateTime: inDays(14, 9), price: 3999, seats: 500, description: 'Two tracks on cloud, AI tooling and developer experience.' },
  { code: 'DERBY-FINAL', name: 'City Derby Final', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'sports', dateTime: inDays(9, 18), price: 799, seats: 1200, description: 'The season decider between the city’s two oldest clubs.' },
  { code: 'HAMLET-REIMAGINED', name: 'Hamlet, Reimagined', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', dateTime: inDays(4, 19), price: 899, seats: 3, description: 'A modern staging of Shakespeare’s tragedy. Almost sold out.' },
  { code: 'JAZZ-MONSOON', name: 'Monsoon Jazz Sessions', venue: 'Blue Frog, Bengaluru', category: 'concert', dateTime: inDays(21, 21), price: 1199, seats: 0, description: 'An intimate night of live jazz. Sold out.' },
  { code: 'AI-PRODUCT-DAY', name: 'AI Product Day', venue: 'NIMHANS Convention Centre, Bengaluru', category: 'conference', dateTime: inDays(30, 10), price: 2499, seats: 300, description: 'Founders and PMs on shipping AI features people actually use.' },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@12345';
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN' },
    create: { name: 'Admin', email, passwordHash, role: 'ADMIN' },
  });

  for (const e of events) {
    const data = {
      name: e.name,
      venue: e.venue,
      category: e.category,
      dateTime: e.dateTime,
      ticketPriceCents: e.price * 100,
      seatsAvailable: e.seats,
      description: e.description,
    };
    await prisma.event.upsert({ where: { code: e.code }, update: data, create: { code: e.code, ...data } });
  }
  console.log(`Seeded admin ${email} and ${events.length} events.`);
}

main().finally(() => prisma.$disconnect());
