# Test report

Generated on 2026-12-10 18:37 UTC by running the suites below. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npm run test:coverage`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 335ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 124ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 106ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 92ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 97ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 93ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 105ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 109ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 86ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 244ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 171ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 120ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 87ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 144ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 177ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 129ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 123ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 129ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 366ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 216ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 189ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 292ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 300ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 281ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 141ms
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 180ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 68ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 135ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 68ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 106ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 103ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 129ms
 ✓ tests/events.test.ts > POST /api/events > rejects unknown category 69ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 52ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 63ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 94ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 65ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 114ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 128ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 122ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 102ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 105ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 102ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 102ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 132ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 140ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 167ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 207ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 170ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 117ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 105ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 180ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 93ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 86ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 420ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 226ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 244ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 29ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 16ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 15ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 434ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 556ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 204ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 30ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 123ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 32ms
 Test Files  5 passed (5)
      Tests  68 passed (68)
   Start at  00:07:31
   Duration  43.94s (import 52%, tests 41%, setup 4%, transform 2%, worker 2%)
     Import  32 modules were evaluated 105 times · 12.94s total, 52% of tracked time
             ~9.00s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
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
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 167ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 393ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 369ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 340ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 42ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 34ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 135ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 31ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 45ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 62ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 353ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 35ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 132ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 113ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 7ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 2ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 1ms
 ✓ src/lib/eventRules.test.ts > bookability > caps a single booking at a sensible maximum 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 0ms
 Test Files  4 passed (4)
      Tests  21 passed (21)
   Start at  00:08:26
   Duration  20.55s (environment 69%, setup 17%, import 7%, tests 5%, transform 1%)
Environment  jsdom was created 4 times · 29.31s total, 69% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
