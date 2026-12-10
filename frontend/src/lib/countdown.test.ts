import { describe, expect, it } from 'vitest';
import { countdown } from './countdown';

const now = new Date('2026-12-11T10:00:00');

describe('countdown', () => {
  it('says Today or Tomorrow by calendar day, not by 24-hour blocks', () => {
    expect(countdown('2026-12-11T21:00:00', now)).toBe('Today');
    expect(countdown('2026-12-12T08:00:00', now)).toBe('Tomorrow');
  });

  it('counts whole days further out', () => {
    expect(countdown('2026-12-17T20:00:00', now)).toBe('In 6 days');
  });

  it('marks events that have already started', () => {
    expect(countdown('2026-12-11T09:00:00', now)).toBe('Started');
  });
});
