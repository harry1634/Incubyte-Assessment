import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/db/prisma';
import { createUser, daysFromNow, insertEvent } from './helpers';

const app = createApp();
let admin: string;
let alice: string;
let bob: string;

beforeEach(async () => {
  admin = (await createUser('ADMIN')).auth;
  alice = (await createUser('USER')).auth;
  bob = (await createUser('USER')).auth;
});

const book = (eventId: string, body: unknown, auth = alice) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body as object);
const seatsOf = async (id: string) => (await prisma.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, decrements seats and records a confirmed booking', async () => {
    const event = await insertEvent({ seatsAvailable: 10, ticketPrice: 25.5 });
    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      tickets: 2,
      totalPrice: 51,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
      event: { id: event.id, name: event.name },
    });
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('allows booking every remaining seat', async () => {
    const event = await insertEvent({ seatsAvailable: 3 });
    expect((await book(event.id, { tickets: 3 })).status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -2 }],
    ['fractional tickets', { tickets: 1.5 }],
    ['a string', { tickets: 'two' }],
    ['a missing count', {}],
  ])('rejects %s and leaves seats unchanged', async (_label, body) => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const res = await book(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('rejects more tickets than seats available and leaves seats unchanged', async () => {
    const event = await insertEvent({ seatsAvailable: 4 });
    const res = await book(event.id, { tickets: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'NOT_ENOUGH_SEATS', message: expect.stringContaining('4') });
    expect(await seatsOf(event.id)).toBe(4);
  });

  it('rejects booking an event that has already started', async () => {
    const event = await insertEvent({ dateTime: daysFromNow(-1).toISOString() });
    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
  });

  it('returns 404 for an unknown event', async () => {
    expect((await book('missing', { tickets: 1 })).status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await insertEvent();
    expect((await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 })).status).toBe(401);
  });

  it('never oversells when bookings race for the last seats', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const results = await Promise.all(Array.from({ length: 6 }, () => book(event.id, { tickets: 3 })));

    const succeeded = results.filter((r) => r.status === 201).length;
    expect(succeeded).toBe(3);
    expect(await seatsOf(event.id)).toBe(1);
  });

  it('keeps the total at the price paid, even if the event price changes later', async () => {
    const event = await insertEvent({ ticketPrice: 40 });
    await book(event.id, { tickets: 2 });
    await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ ticketPrice: 99 });

    const mine = await request(app).get('/api/bookings/me').set('Authorization', alice);
    expect(mine.body[0].totalPrice).toBe(80);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (id: string, body: unknown, auth = admin) =>
    request(app).post(`/api/events/${id}/add-seats`).set('Authorization', auth).send(body as object);

  it('lets an admin add seats', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const res = await addSeats(event.id, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it('forbids regular users', async () => {
    const event = await insertEvent();
    expect((await addSeats(event.id, { seats: 5 }, alice)).status).toBe(403);
  });

  it.each([[{ seats: 0 }], [{ seats: -5 }], [{ seats: 2.5 }], [{}]])('rejects %j', async (body) => {
    const event = await insertEvent({ seatsAvailable: 10 });
    expect((await addSeats(event.id, body)).status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await addSeats('missing', { seats: 5 })).status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it('lists only the caller\'s bookings, newest first, with event details', async () => {
    const first = await insertEvent({ name: 'First' });
    const second = await insertEvent({ name: 'Second' });
    await book(first.id, { tickets: 1 });
    await book(second.id, { tickets: 2 });
    await book(first.id, { tickets: 1 }, bob);

    const res = await request(app).get('/api/bookings/me').set('Authorization', alice);

    expect(res.status).toBe(200);
    expect(res.body.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Second', 'First']);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (id: string, auth = alice) =>
    request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', auth);

  it('cancels the booking and returns its tickets to the event', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 4 })).body;

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'CANCELLED', cancelledAt: expect.any(String) });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('does not let another user cancel it', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 4 })).body;

    const res = await cancel(booking.id, bob);

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(6);
  });

  it('cannot cancel the same booking twice', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 4 })).body;
    await cancel(booking.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('only returns the seats once when two cancellations race', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 4 })).body;

    const results = await Promise.all([cancel(booking.id), cancel(booking.id), cancel(booking.id)]);

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot cancel once the event has started', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, { tickets: 2 })).body;
    await prisma.event.update({ where: { id: event.id }, data: { dateTime: daysFromNow(-1) } });

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel('missing')).status).toBe(404);
  });
});

describe('booking edge cases found in review', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('tells the client how many seats were requested and how many are left', async () => {
    const event = await insertEvent({ seatsAvailable: 4 });
    const res = await book(event.id, { tickets: 5 });
    expect(res.body.error.details).toEqual({ requested: 5, available: 4 });
  });

  it('rejects a booking whose total is too large to store, with a clear error and no seat change', async () => {
    // ₹10,00,000 a ticket x 22 tickets is more paise than a 32-bit column can hold.
    const event = await insertEvent({ ticketPrice: 1_000_000, seatsAvailable: 50 });
    const res = await book(event.id, { tickets: 22 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BOOKING_TOO_LARGE');
    expect(await seatsOf(event.id)).toBe(50);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(0);
  });

  it('does not list an event at the exact moment it starts, since it can no longer be booked', async () => {
    // A minute ahead: close enough that the test user's 1-hour token is still valid at the frozen time.
    const startsNow = new Date(Math.ceil(Date.now() / 1000) * 1000 + 60_000);
    const event = await insertEvent({ dateTime: startsNow.toISOString() });
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(startsNow);

    const res = await request(app).get('/api/events').set('Authorization', alice);
    expect(res.status).toBe(200);
    expect(res.body.map((e: { id: string }) => e.id)).not.toContain(event.id);
  });
});
