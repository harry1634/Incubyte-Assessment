# Test report

Generated on 2026-12-10 18:52 UTC by running the suites below. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npm run test:coverage`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 181ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 70ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 137ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 98ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 106ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 138ms
 ✓ tests/events.test.ts > POST /api/events > rejects empty category 65ms
 ✓ tests/events.test.ts > POST /api/events > rejects overlong category 93ms
 ✓ tests/events.test.ts > POST /api/events > rejects category with symbols 234ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 77ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 58ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 58ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 59ms
 ✓ tests/events.test.ts > custom categories > accepts a category beyond the suggested four and normalises it 83ms
 ✓ tests/events.test.ts > custom categories > can be set when updating an event 93ms
 ✓ tests/events.test.ts > custom categories > is searchable, case-insensitively 97ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 105ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 111ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 149ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 161ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 203ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 141ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 126ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 167ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 332ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 286ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 500ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 473ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 435ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 106ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 195ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 187ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 171ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 479ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 157ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 192ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 145ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 163ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 132ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 148ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 93ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 94ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 97ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 92ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 535ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 729ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 396ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 256ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 312ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 185ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 245ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 230ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 472ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 830ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 544ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 223ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 217ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 317ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 390ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 669ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 652ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 331ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 352ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 39ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 23ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 24ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 517ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 390ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 310ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 46ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 108ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 21ms
 Test Files  5 passed (5)
      Tests  73 passed (73)
   Start at  00:22:28
   Duration  65.71s (import 49%, tests 43%, setup 4%, transform 2%, worker 2%)
     Import  32 modules were evaluated 105 times · 18.93s total, 49% of tracked time
             ~13.16s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.57 |    89.21 |   96.92 |   98.36 |                   
 src/config        |      75 |     37.5 |      75 |   85.71 |                   
  env.ts           |      75 |     37.5 |      75 |   85.71 | 15                
 src/errors        |      90 |      100 |   83.33 |      90 |                   
  AppError.ts      |      90 |      100 |   83.33 |      90 | 17                
 src/middleware    |     100 |       90 |     100 |     100 |                   
  errorHandler.ts  |     100 |       80 |     100 |     100 | 16,24             
 src/services      |   97.82 |    93.93 |     100 |   98.66 |                   
  ...ingService.ts |     100 |    95.45 |     100 |     100 | 23                
  eventService.ts  |   96.66 |    93.75 |     100 |   96.15 | 32                
  tokenService.ts  |   85.71 |       75 |     100 |     100 | 21                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 97.57% ( 201/206 )
Branches     : 89.21% ( 91/102 )
Functions    : 96.92% ( 63/65 )
Lines        : 98.36% ( 180/183 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/frontend
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 516ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 597ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > offers the suggested categories plus a Custom option 736ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 209ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 61ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 38ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 46ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 361ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 65ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 303ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 157ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > submits a typed custom category 1766ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > opens in Custom mode when editing an event with a custom category 67ms
 ✓ src/lib/api.test.ts > api error handling > surfaces the API error message 37ms
 ✓ src/lib/api.test.ts > api error handling > explains that the server is down when a proxy answers with a bare 502 4ms
 ✓ src/lib/api.test.ts > api error handling > explains a network failure 46ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 154ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 280ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 39ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 26ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 7ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 1ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 1ms
 ✓ src/lib/eventRules.test.ts > bookability > caps a single booking at a sensible maximum 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 1ms
 Test Files  6 passed (6)
      Tests  27 passed (27)
   Start at  00:23:48
   Duration  28.68s (environment 67%, setup 19%, tests 7%, import 5%, transform 1%)
Environment  jsdom was created 6 times · 50.85s total, 67% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
