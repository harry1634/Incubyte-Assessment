import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

const respond = (status: number, body: string) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })));

describe('api error handling', () => {
  it('surfaces the API error message', async () => {
    respond(409, JSON.stringify({ error: { code: 'EVENT_CODE_TAKEN', message: 'An event with code X already exists' } }));
    await expect(api.listEvents()).rejects.toMatchObject({ code: 'EVENT_CODE_TAKEN', message: 'An event with code X already exists' });
  });

  it('explains that the server is down when a proxy answers with a bare 502', async () => {
    respond(502, '');
    await expect(api.listEvents()).rejects.toMatchObject({ code: 'SERVER_UNAVAILABLE', message: expect.stringMatching(/cannot reach the server/i) });
  });

  it('explains a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(api.listEvents()).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });
});
