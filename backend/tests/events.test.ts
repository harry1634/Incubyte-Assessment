import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createUser, daysFromNow, eventPayload, insertEvent } from './helpers';

const app = createApp();
let admin: string;
let user: string;

beforeEach(async () => {
  admin = (await createUser('ADMIN')).auth;
  user = (await createUser('USER')).auth;
});

describe('authentication guard', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('rejects a tampered token', async () => {
    const res = await request(app).get('/api/events').set('Authorization', `${user}x`);
    expect(res.status).toBe(401);
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event and returns it with an id', async () => {
    const payload = eventPayload({ code: 'ROCK-2027' });
    const res = await request(app).post('/api/events').set('Authorization', admin).send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      code: 'ROCK-2027',
      name: payload.name,
      venue: 'Grand Arena',
      category: 'concert',
      ticketPrice: 49.99,
      seatsAvailable: 100,
    });
    expect(new Date(res.body.dateTime).toISOString()).toBe(payload.dateTime);
  });

  it('forbids regular users', async () => {
    const res = await request(app).post('/api/events').set('Authorization', user).send(eventPayload());
    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code, case-insensitively', async () => {
    await request(app).post('/api/events').set('Authorization', admin).send(eventPayload({ code: 'DUP-1' }));
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', admin)
      .send(eventPayload({ code: 'dup-1' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'EVENT_CODE_TAKEN', message: expect.stringContaining('DUP-1') });
  });

  it('treats a code with surrounding spaces as the same code', async () => {
    await request(app).post('/api/events').set('Authorization', admin).send(eventPayload({ code: 'SPACE-1' }));
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', admin)
      .send(eventPayload({ code: '  space-1  ' }));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
  });

  it('gives a clear 409, never a 500, when two admins create the same code at once', async () => {
    const results = await Promise.all(
      Array.from({ length: 4 }, () =>
        request(app).post('/api/events').set('Authorization', admin).send(eventPayload({ code: 'RACE-1' })),
      ),
    );

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    for (const r of results.filter((r) => r.status !== 201)) {
      expect(r.status).toBe(409);
      expect(r.body.error.code).toBe('EVENT_CODE_TAKEN');
    }
  });

  it.each([
    ['empty category', { category: '   ' }],
    ['overlong category', { category: 'x'.repeat(41) }],
    ['category with symbols', { category: 'concert<script>' }],
    ['negative price', { ticketPrice: -1 }],
    ['fractional seats', { seatsAvailable: 2.5 }],
    ['invalid date', { dateTime: 'tomorrow-ish' }],
    ['missing name', { name: '' }],
  ])('rejects %s', async (_label, override) => {
    const res = await request(app).post('/api/events').set('Authorization', admin).send(eventPayload(override));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('custom categories', () => {
  it('accepts a category beyond the suggested four and normalises it', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', admin)
      .send(eventPayload({ category: '  Stand-up Comedy ' }));

    expect(res.status).toBe(201);
    expect(res.body.category).toBe('stand-up comedy');
  });

  it('can be set when updating an event', async () => {
    const event = await insertEvent({ category: 'concert' });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ category: 'Workshop' });

    expect(res.status).toBe(200);
    expect(res.body.category).toBe('workshop');
  });

  it('is searchable, case-insensitively', async () => {
    await insertEvent({ name: 'Laugh Riot', category: 'comedy' });
    await insertEvent({ name: 'Rock Night', category: 'concert' });

    const res = await request(app).get('/api/events/search').query({ category: 'Comedy' }).set('Authorization', user);

    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Laugh Riot']);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await insertEvent({ name: 'Later', dateTime: daysFromNow(20).toISOString() });
    await insertEvent({ name: 'Past', dateTime: daysFromNow(-1).toISOString() });
    await insertEvent({ name: 'Sooner', dateTime: daysFromNow(2).toISOString() });

    const res = await request(app).get('/api/events').set('Authorization', user);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await insertEvent({ name: 'Jazz Night', venue: 'Blue Hall', category: 'concert', ticketPrice: 30, dateTime: daysFromNow(3).toISOString() });
    await insertEvent({ name: 'TechConf', venue: 'Expo Centre', category: 'conference', ticketPrice: 200, dateTime: daysFromNow(15).toISOString() });
    await insertEvent({ name: 'Derby Final', venue: 'City Stadium', category: 'sports', ticketPrice: 80, dateTime: daysFromNow(30).toISOString() });
  });

  const search = (query: Record<string, string>) =>
    request(app).get('/api/events/search').query(query).set('Authorization', user);
  const names = (res: request.Response) => res.body.map((e: { name: string }) => e.name);

  it('matches name case-insensitively', async () => {
    expect(names(await search({ name: 'jazz' }))).toEqual(['Jazz Night']);
  });

  it('matches venue partially', async () => {
    expect(names(await search({ venue: 'stadium' }))).toEqual(['Derby Final']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'conference' }))).toEqual(['TechConf']);
  });

  it('filters by price range (inclusive)', async () => {
    expect(names(await search({ minPrice: '30', maxPrice: '80' }))).toEqual(['Jazz Night', 'Derby Final']);
  });

  it('filters by date range', async () => {
    const res = await search({ from: daysFromNow(10).toISOString(), to: daysFromNow(20).toISOString() });
    expect(names(res)).toEqual(['TechConf']);
  });

  it('combines filters', async () => {
    expect(names(await search({ category: 'concert', maxPrice: '20' }))).toEqual([]);
  });

  it('rejects a price range where min exceeds max', async () => {
    const res = await search({ minPrice: '100', maxPrice: '10' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update an event partially', async () => {
    const event = await insertEvent({ name: 'Old name' });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ name: 'New name', ticketPrice: 10 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'New name', ticketPrice: 10, code: event.code });
  });

  it('rejects changing the code to one another event uses', async () => {
    await insertEvent({ code: 'TAKEN' });
    const event = await insertEvent({ code: 'MINE' });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ code: 'taken' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
  });

  it('gives a clear 409 when two updates race to take the same code', async () => {
    const a = await insertEvent({ code: 'A-1' });
    const b = await insertEvent({ code: 'B-1' });

    const results = await Promise.all([
      request(app).put(`/api/events/${a.id}`).set('Authorization', admin).send({ code: 'WANTED' }),
      request(app).put(`/api/events/${b.id}`).set('Authorization', admin).send({ code: 'WANTED' }),
    ]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
  });

  it('allows keeping the event\'s own code', async () => {
    const event = await insertEvent({ code: 'SAME' });
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', admin).send({ code: 'SAME' });
    expect(res.status).toBe(200);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).put('/api/events/nope').set('Authorization', admin).send({ name: 'x' });
    expect(res.status).toBe(404);
  });

  it('forbids regular users', async () => {
    const event = await insertEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set('Authorization', user).send({ name: 'x' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await insertEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', admin);
    expect(res.status).toBe(204);

    const list = await request(app).get('/api/events').set('Authorization', admin);
    expect(list.body).toHaveLength(0);
  });

  it('forbids regular users', async () => {
    const event = await insertEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set('Authorization', user);
    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).delete('/api/events/nope').set('Authorization', admin);
    expect(res.status).toBe(404);
  });
});
