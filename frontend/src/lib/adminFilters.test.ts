import { describe, expect, it } from 'vitest';
import { makeEvent } from '../test/factories';
import { filterAdminEvents, stockStatus } from './adminFilters';

const jazz = makeEvent({ id: '1', name: 'Monsoon Jazz', code: 'JAZZ-MONSOON', venue: 'Blue Frog, Bengaluru', category: 'concert', seatsAvailable: 0 });
const hamlet = makeEvent({ id: '2', name: 'Hamlet', code: 'HAMLET', venue: 'Prithvi Theatre', category: 'theatre', seatsAvailable: 3 });
const derby = makeEvent({ id: '3', name: 'City Derby', code: 'DERBY-FINAL', venue: 'JLN Stadium', category: 'sports', seatsAvailable: 1200 });
const all = [jazz, hamlet, derby];
const none = { query: '', status: 'all', category: '' } as const;

describe('stockStatus', () => {
  it('labels events as sold out, selling fast or on sale', () => {
    expect(stockStatus(jazz)).toBe('sold-out');
    expect(stockStatus(hamlet)).toBe('selling-fast');
    expect(stockStatus(derby)).toBe('on-sale');
  });
});

describe('filterAdminEvents', () => {
  it('returns everything when no filter is set', () => {
    expect(filterAdminEvents(all, none)).toEqual(all);
  });

  it('matches the query against name, code and venue, ignoring case', () => {
    expect(filterAdminEvents(all, { ...none, query: 'derby-final' })).toEqual([derby]);
    expect(filterAdminEvents(all, { ...none, query: 'blue frog' })).toEqual([jazz]);
    expect(filterAdminEvents(all, { ...none, query: '  hamlet ' })).toEqual([hamlet]);
  });

  it('filters by stock status and category together', () => {
    expect(filterAdminEvents(all, { ...none, status: 'sold-out' })).toEqual([jazz]);
    expect(filterAdminEvents(all, { ...none, status: 'on-sale', category: 'theatre' })).toEqual([]);
    expect(filterAdminEvents(all, { ...none, category: 'theatre' })).toEqual([hamlet]);
  });
});
