# Test report

Generated on 2026-12-10 17:38 UTC by running the suites below. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npm run test:coverage`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 280ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 128ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 110ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 93ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 108ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 103ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 88ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 91ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 251ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 175ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 119ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 89ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 145ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 152ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 138ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 139ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 134ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 328ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 233ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 186ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 276ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 331ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 213ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 122ms
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 164ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 66ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 147ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 67ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 85ms
 ✓ tests/events.test.ts > POST /api/events > rejects unknown category 65ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 53ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 59ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 55ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 53ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 102ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 123ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 115ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 112ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 114ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 119ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 100ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 105ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 97ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 90ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 104ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 82ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 109ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 170ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 87ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 115ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 428ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 239ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 262ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 26ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 16ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 16ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 458ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 456ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 375ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 61ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 265ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 32ms
 Test Files  5 passed (5)
      Tests  65 passed (65)
   Start at  23:08:54
   Duration  42.97s (import 53%, tests 39%, setup 4%, transform 2%, worker 2%)
     Import  32 modules were evaluated 105 times · 13.09s total, 53% of tracked time
             ~9.10s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.02 |    90.29 |   96.77 |   98.89 |                   
 src/config        |      75 |     37.5 |      75 |   85.71 |                   
  env.ts           |      75 |     37.5 |      75 |   85.71 | 15                
 src/errors        |      90 |      100 |   83.33 |      90 |                   
  AppError.ts      |      90 |      100 |   83.33 |      90 | 17                
 src/middleware    |     100 |       90 |     100 |     100 |                   
  errorHandler.ts  |     100 |       80 |     100 |     100 | 16,24             
 src/services      |   98.87 |    95.52 |     100 |     100 |                   
  ...ingService.ts |     100 |    95.45 |     100 |     100 | 23                
  eventService.ts  |     100 |    96.96 |     100 |     100 | 51                
  tokenService.ts  |   85.71 |       75 |     100 |     100 | 21                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 98.02% ( 199/203 )
Branches     : 90.29% ( 93/103 )
Functions    : 96.77% ( 60/62 )
Lines        : 98.89% ( 179/181 )
================================================================================
```

## Frontend: `cd frontend && npm test`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/frontend
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 160ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 309ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 327ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 329ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 27ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 20ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 160ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 31ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 23ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 37ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 302ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 33ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 189ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 97ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 7ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 2ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 1ms
 ✓ src/lib/eventRules.test.ts > bookability > caps a single booking at a sensible maximum 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 0ms
 Test Files  4 passed (4)
      Tests  21 passed (21)
   Start at  23:09:49
   Duration  19.64s (environment 71%, setup 16%, import 6%, tests 5%, transform 1%)
Environment  jsdom was created 4 times · 27.28s total, 71% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
