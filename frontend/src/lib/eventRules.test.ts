import { describe, expect, it } from 'vitest';
import { bookability, canCancel, MAX_TICKETS_PER_BOOKING } from './eventRules';
import { makeBooking, makeEvent } from '../test/factories';

const now = new Date('2027-01-01T12:00:00Z');

describe('bookability', () => {
  it('is bookable when seats remain and the event is in the future', () => {
    expect(bookability(makeEvent({ seatsAvailable: 5, dateTime: '2027-02-01T18:00:00Z' }), now)).toEqual({
      canBook: true,
      reason: null,
      maxTickets: 5,
    });
  });

  it('is not bookable when sold out', () => {
    expect(bookability(makeEvent({ seatsAvailable: 0 }), now)).toMatchObject({ canBook: false, reason: 'SOLD_OUT' });
  });

  it('is not bookable once the event has started, even with seats left', () => {
    const started = makeEvent({ seatsAvailable: 50, dateTime: '2027-01-01T11:59:00Z' });
    expect(bookability(started, now)).toMatchObject({ canBook: false, reason: 'STARTED' });
  });

  it('caps a single booking at a sensible maximum', () => {
    expect(bookability(makeEvent({ seatsAvailable: 5000 }), now).maxTickets).toBe(MAX_TICKETS_PER_BOOKING);
  });
});

describe('canCancel', () => {
  it('allows cancelling a confirmed booking before the event', () => {
    expect(canCancel(makeBooking(), now)).toBe(true);
  });

  it('disallows cancelling an already-cancelled booking', () => {
    expect(canCancel(makeBooking({ status: 'CANCELLED' }), now)).toBe(false);
  });

  it('disallows cancelling once the event has started', () => {
    const past = makeBooking({ event: makeEvent({ dateTime: '2026-12-31T10:00:00Z' }) });
    expect(canCancel(past, now)).toBe(false);
  });
});
