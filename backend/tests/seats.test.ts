import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { prisma } from '../src/db/prisma';
import { createUser, insertEvent } from './helpers';

/**
 * Seat selection: every event has a seat map, a seat can be held by one
 * confirmed booking only, and cancelling releases it.
 */
const app = createApp();
let alice: string;
let bob: string;

beforeEach(async () => {
  alice = (await createUser('USER')).auth;
  bob = (await createUser('USER')).auth;
});

const seatMap = (eventId: string, auth = alice) => request(app).get(`/api/events/${eventId}/seats`).set('Authorization', auth);
const book = (eventId: string, body: object, auth = alice) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body);
const seatsOf = async (id: string) => (await prisma.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;

describe('GET /api/events/:id/seats', () => {
  // 20 seats are laid out as rows A (7), B (7) and C (6); 25 as rows of 8.
  it('describes the seat map: rows of labelled seats sized to the event, none taken yet', async () => {
    const event = await insertEvent({ seatsAvailable: 25 });
    const res = await seatMap(event.id);

    expect(res.status).toBe(200);
    expect(res.body.totalSeats).toBe(25);
    expect(res.body.taken).toEqual([]);
    expect(res.body.rows.flatMap((r: { seats: string[] }) => r.seats)).toHaveLength(25);
    expect(res.body.rows[0]).toMatchObject({ label: 'A' });
    expect(res.body.rows[0].seats[0]).toBe('A1');
  });

  it('lays out halls as straight rows facing the stage', async () => {
    const event = await insertEvent({ category: 'concert', seatsAvailable: 25 });
    expect((await seatMap(event.id)).body.layout).toBe('rows');
  });

  it('lays out sports events as a stadium bowl: rings around the pitch that grow outward', async () => {
    const event = await insertEvent({ category: 'sports', seatsAvailable: 100 });
    const res = await seatMap(event.id);

    expect(res.body.layout).toBe('bowl');
    const sizes = res.body.rows.map((r: { seats: string[] }) => r.seats.length);
    expect(sizes).toEqual([24, 30, 36, 10]);
    expect(res.body.rows[0].seats[0]).toBe('A1');
  });

  it('books a stadium seat by its ring label', async () => {
    const event = await insertEvent({ category: 'sports', seatsAvailable: 100 });
    const res = await book(event.id, { tickets: 1, seats: ['C36'] });
    expect(res.status).toBe(201);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await seatMap('missing')).status).toBe(404);
  });

  it('falls back to general admission for very large events', async () => {
    const event = await insertEvent({ seatsAvailable: 50_000 });
    const res = await seatMap(event.id);
    expect(res.body).toMatchObject({ generalAdmission: true, totalSeats: 50_000, rows: [] });
  });
});

describe('booking chosen seats', () => {
  it('books exactly the chosen seats and shows them as taken to everyone', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const res = await book(event.id, { tickets: 2, seats: ['A3', 'A4'] });

    expect(res.status).toBe(201);
    expect(res.body.seats).toEqual(['A3', 'A4']);
    expect(await seatsOf(event.id)).toBe(18);
    expect((await seatMap(event.id, bob)).body.taken).toEqual(['A3', 'A4']);
  });

  it('keeps the map the same size after bookings (taken seats still count toward the hall)', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    await book(event.id, { tickets: 2, seats: ['A1', 'A2'] });
    expect((await seatMap(event.id)).body.totalSeats).toBe(20);
  });

  it('refuses a seat someone else already holds, and leaves seats unchanged', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    await book(event.id, { tickets: 1, seats: ['B2'] }, bob);
    const res = await book(event.id, { tickets: 2, seats: ['B1', 'B2'] });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'SEAT_TAKEN', details: { seats: ['B2'] } });
    expect(await seatsOf(event.id)).toBe(19);
  });

  it('lets only one of two people racing for the same seat win', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const results = await Promise.all([book(event.id, { tickets: 1, seats: ['C5'] }), book(event.id, { tickets: 1, seats: ['C5'] }, bob)]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await seatsOf(event.id)).toBe(19);
    expect(await prisma.bookedSeat.count({ where: { eventId: event.id } })).toBe(1);
  });

  it('requires one seat per ticket', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const res = await book(event.id, { tickets: 3, seats: ['A1', 'A2'] });
    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(20);
  });

  it('rejects seats that are not on the map, or the same seat twice', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const unknown = await book(event.id, { tickets: 1, seats: ['Z99'] });
    const twice = await book(event.id, { tickets: 2, seats: ['A1', 'A1'] });

    expect(unknown.status).toBe(400);
    expect(unknown.body.error.code).toBe('INVALID_SEAT');
    expect(twice.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(20);
  });
});

describe('booking without choosing seats (the brief\'s { tickets } contract)', () => {
  it('assigns the best free seats automatically, skipping taken ones', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    await book(event.id, { tickets: 1, seats: ['A1'] }, bob);
    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.seats).toEqual(['A2', 'A3']);
  });
});

describe('cancelling frees the seats', () => {
  it('makes the seats bookable again', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const booked = await book(event.id, { tickets: 2, seats: ['C1', 'C2'] });
    await request(app).post(`/api/bookings/${booked.body.id}/cancel`).set('Authorization', alice);

    expect((await seatMap(event.id)).body.taken).toEqual([]);
    expect((await book(event.id, { tickets: 1, seats: ['C1'] }, bob)).status).toBe(201);
  });

  it('still lists the seats on the cancelled booking for the record', async () => {
    const event = await insertEvent({ seatsAvailable: 20 });
    const booked = await book(event.id, { tickets: 1, seats: ['B7'] });
    const cancelled = await request(app).post(`/api/bookings/${booked.body.id}/cancel`).set('Authorization', alice);
    expect(cancelled.body.seats).toEqual(['B7']);
  });
});
