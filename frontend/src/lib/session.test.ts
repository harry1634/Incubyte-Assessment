import { beforeEach, describe, expect, it } from 'vitest';
import { sessionStore } from './session';

const session = { token: 'jwt-123', user: { id: 'u1', name: 'Sai', email: 'sai@example.com', role: 'USER' as const } };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('sessionStore', () => {
  it('keeps the session across browser restarts when "remember me" is on', () => {
    sessionStore.save(session, true);
    expect(localStorage.length).toBe(1);
    expect(sessionStorage.length).toBe(0);
    expect(sessionStore.load()).toEqual(session);
  });

  it('keeps the session only for this browser session when "remember me" is off', () => {
    sessionStore.save(session, false);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(1);
    expect(sessionStore.load()).toEqual(session);
  });

  it('replaces a previous session stored in the other place', () => {
    sessionStore.save(session, true);
    sessionStore.save({ ...session, token: 'jwt-456' }, false);
    expect(localStorage.length).toBe(0);
    expect(sessionStore.load()?.token).toBe('jwt-456');
  });

  it('clears both places on logout', () => {
    sessionStore.save(session, true);
    sessionStore.clear();
    expect(sessionStore.load()).toBeNull();
  });

  it('ignores corrupted stored data', () => {
    localStorage.setItem('tickethub.session', '{not json');
    expect(sessionStore.load()).toBeNull();
  });
});
