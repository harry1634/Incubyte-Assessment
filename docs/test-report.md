# Test report

Generated on 2026-12-10 20:11 UTC by running the suites below with the verbose reporter. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npx vitest run --coverage --reporter=verbose`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8
(node:17672) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 376ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 123ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 95ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 80ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 81ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 90ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 75ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 88ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 83ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 77ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 67ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 207ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 208ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 134ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 85ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 98ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 104ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 110ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 157ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 94ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 341ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 214ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 147ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 180ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 183ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 163ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 141ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > tells the client how many seats were requested and how many are left 346ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > rejects a booking whose total is too large to store, with a clear error and no seat change 198ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > does not list an event at the exact moment it starts, since it can no longer be booked 148ms
(node:20068) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 172ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 56ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 136ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 62ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 108ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 98ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 132ms
 ✓ tests/events.test.ts > POST /api/events > rejects empty category 69ms
 ✓ tests/events.test.ts > POST /api/events > rejects overlong category 61ms
 ✓ tests/events.test.ts > POST /api/events > rejects category with symbols 54ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 75ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 56ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 55ms
 ✓ tests/events.test.ts > custom categories > accepts a category beyond the suggested four and normalises it 59ms
 ✓ tests/events.test.ts > custom categories > can be set when updating an event 103ms
 ✓ tests/events.test.ts > custom categories > is searchable, case-insensitively 101ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 101ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 96ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 91ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 105ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 105ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 110ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 116ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 111ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 79ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 103ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 190ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 118ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 101ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 74ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 122ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 71ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 66ms
(node:20848) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 448ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 253ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 291ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 25ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 11ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 11ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 550ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 614ms
(node:22848) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/security.test.ts > JWT verification is strict > rejects a correctly signed token that has no expiry 155ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects a token signed with a different HMAC algorithm 45ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects an unknown role instead of quietly treating it as USER 31ms
 ✓ tests/security.test.ts > JWT verification is strict > reads a numeric JWT_EXPIRES_IN as seconds, not milliseconds 15ms
 ✓ tests/security.test.ts > JWT verification is strict > refuses to sign with a short, guessable secret 7ms
 ✓ tests/security.test.ts > login and registration hardening > still runs a bcrypt comparison for an unknown email, so timing does not reveal which emails exist 250ms
 ✓ tests/security.test.ts > login and registration hardening > rejects passwords longer than the 72 bytes bcrypt actually uses 16ms
 ✓ tests/security.test.ts > login and registration hardening > answers 409, not 500, when the same email registers twice at the same moment 900ms
 ✓ tests/security.test.ts > login and registration hardening > rate-limits repeated login attempts and marks auth responses as uncacheable 657ms
(node:12376) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 165ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 42ms
(node:22620) [WRN_ERL_DEPRECATED_DEFAULT_EXPORT] DeprecationWarning: The default export of express-rate-limit is deprecated and will be removed in the next major version. Use the named export instead: import { rateLimit } from 'express-rate-limit'. See https://express-rate-limit.github.io/WRN_ERL_DEPRECATED_DEFAULT_EXPORT/ for more information.
(Use `node --trace-deprecation ...` to show where the warning was created)
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 116ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 17ms
 Test Files  6 passed (6)
      Tests  85 passed (85)
   Start at  01:40:50
   Duration  49.49s (import 53%, tests 40%, setup 3%, transform 2%, worker 2%)
     Import  34 modules were evaluated 126 times · 16.37s total, 53% of tracked time
             ~11.96s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.25 |    90.83 |   98.59 |   98.52 |                   
 src/config        |   83.33 |    57.14 |      80 |      90 |                   
  env.ts           |   83.33 |    57.14 |      80 |      90 | 26                
 src/middleware    |     100 |       95 |     100 |     100 |                   
  errorHandler.ts  |     100 |       90 |     100 |     100 | 16                
 src/services      |   98.09 |    94.73 |     100 |    97.7 |                   
  authService.ts   |   95.23 |    91.66 |     100 |   93.33 | 49                
  ...ingService.ts |     100 |    95.83 |     100 |     100 | 26                
  eventService.ts  |   96.66 |    93.75 |     100 |   96.15 | 32                
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 98.25% ( 225/229 )
Branches     : 90.83% ( 109/120 )
Functions    : 98.59% ( 70/71 )
Lines        : 98.52% ( 201/204 )
================================================================================
```

## Frontend: `cd frontend && npx vitest run --reporter=verbose`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/frontend
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 128ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > offers the suggested categories plus a Custom option 337ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 264ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 36ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 29ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 282ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 245ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 33ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 123ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 105ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > submits a typed custom category 1504ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > opens in Custom mode when editing an event with a custom category 63ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session across browser restarts when "remember me" is on 9ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session only for this browser session when "remember me" is off 1ms
 ✓ src/lib/session.test.ts > sessionStore > replaces a previous session stored in the other place 8ms
 ✓ src/lib/session.test.ts > sessionStore > clears both places on logout 1ms
 ✓ src/lib/session.test.ts > sessionStore > ignores corrupted stored data 2ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 310ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 109ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 29ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 21ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 33ms
 ✓ src/lib/theme.test.ts > themeStore > follows the system preference until the user picks a theme 11ms
 ✓ src/lib/theme.test.ts > themeStore > remembers the user's choice over the system preference 2ms
 ✓ src/lib/theme.test.ts > applyTheme > toggles the dark class and color-scheme on the root element 20ms
 ✓ src/lib/api.test.ts > api error handling > surfaces the API error message 23ms
 ✓ src/lib/api.test.ts > api error handling > explains that the server is down when a proxy answers with a bare 502 3ms
 ✓ src/lib/api.test.ts > api error handling > explains a network failure 2ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 10ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 3ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 1ms
 ✓ src/lib/eventRules.test.ts > bookability > lets a single booking take every seat left, with no extra cap 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 1ms
 ✓ src/lib/adminFilters.test.ts > stockStatus > labels events as sold out, selling fast or on sale 7ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > returns everything when no filter is set 2ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > matches the query against name, code and venue, ignoring case 1ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > filters by stock status and category together 1ms
 ✓ src/lib/countdown.test.ts > countdown > says Today or Tomorrow by calendar day, not by 24-hour blocks 4ms
 ✓ src/lib/countdown.test.ts > countdown > counts whole days further out 0ms
 ✓ src/lib/countdown.test.ts > countdown > marks events that have already started 0ms
 Test Files  10 passed (10)
      Tests  42 passed (42)
   Start at  01:08:32
   Duration  28.35s (environment 71%, setup 19%, tests 5%, import 4%, transform 1%)
Environment  jsdom was created 10 times · 49.08s total, 71% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
