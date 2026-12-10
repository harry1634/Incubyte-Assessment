import type { User } from './types';

export interface StoredSession {
  token: string;
  user: User;
}

const KEY = 'tickethub.session';

/**
 * Keeps the logged-in session. "Remember me" uses localStorage (survives a browser
 * restart); otherwise sessionStorage (cleared when the browser session ends).
 */
export const sessionStore = {
  load(): StoredSession | null {
    for (const store of [localStorage, sessionStorage]) {
      const raw = store.getItem(KEY);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as StoredSession;
        if (parsed?.token && parsed?.user) return parsed;
      } catch {
        store.removeItem(KEY);
      }
    }
    return null;
  },
  save(session: StoredSession, remember: boolean) {
    this.clear();
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session));
  },
  clear() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  },
};
