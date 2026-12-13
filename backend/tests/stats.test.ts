import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/db/prisma';
import { createUser, daysFromNow, insertEvent } from './helpers';

const app = createApp();
let admin: string;
let alice: string;

beforeEach(async () => {
  admin = (await createUser('ADMIN')).auth;
  alice = (await createUser('USER')).auth;
});

const book = async (eventId: string, tickets: number) => {
  const res = await request(app).post(`/api/events/${eventId}/book`).set('Authorization', alice).send({ tickets });
  expect(res.status).toBe(201);
  return res.body.id as string;
};
const stats = (auth = admin) => request(app).get('/api/bookings/stats').set('Authorization', auth);

describe('GET /api/bookings/stats', () => {
  it('is zero when nothing has been booked', async () => {
    const res = await stats();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ bookingsToday: 0, ticketsToday: 0, revenueToday: 0, revenue: 0, seatsSold: 0 });
  });

  it("counts today's bookings, revenue and seats sold", async () => {
    const concert = await insertEvent({ ticketPrice: 25, seatsAvailable: 50 });
    const talk = await insertEvent({ ticketPrice: 10, seatsAvailable: 50 });
    await book(concert.id, 2);
    await book(talk.id, 3);

    expect((await stats()).body).toEqual({ bookingsToday: 2, ticketsToday: 5, revenueToday: 80, revenue: 80, seatsSold: 5 });
  });

  it('leaves out cancelled bookings', async () => {
    const event = await insertEvent({ ticketPrice: 25 });
    await book(event.id, 1);
    const cancelled = await book(event.id, 4);
    await request(app).post(`/api/bookings/${cancelled}/cancel`).set('Authorization', alice).expect(200);

    expect((await stats()).body).toEqual({ bookingsToday: 1, ticketsToday: 1, revenueToday: 25, revenue: 25, seatsSold: 1 });
  });

  it('keeps earlier bookings in revenue but not in today', async () => {
    const event = await insertEvent({ ticketPrice: 25 });
    const old = await book(event.id, 2);
    await prisma.booking.update({ where: { id: old }, data: { bookedAt: daysFromNow(-2) } });
    await book(event.id, 1);

    expect((await stats()).body).toMatchObject({ bookingsToday: 1, ticketsToday: 1, revenueToday: 25, revenue: 75 });
  });

  it('counts seats sold only for events still to come', async () => {
    const event = await insertEvent({ ticketPrice: 25 });
    await book(event.id, 2);
    await prisma.event.update({ where: { id: event.id }, data: { dateTime: daysFromNow(-1) } });

    expect((await stats()).body).toMatchObject({ seatsSold: 0, revenue: 50 });
  });

  it('is admin only', async () => {
    expect((await stats(alice)).status).toBe(403);
    expect((await request(app).get('/api/bookings/stats')).status).toBe(401);
  });
});
