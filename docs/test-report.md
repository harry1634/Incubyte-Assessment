# Test report

Generated on 2026-12-10 19:11 UTC by running the suites below with the verbose reporter. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npx vitest run --coverage --reporter=verbose`

```text
 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 284ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 126ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 114ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 220ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 141ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 121ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 122ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 139ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 123ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 94ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 92ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 206ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 171ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 195ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 162ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 121ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 148ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 159ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 151ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 125ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 281ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 233ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 201ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 271ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 561ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 227ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 104ms
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 201ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 84ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 161ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 77ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 102ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 100ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 123ms
 ✓ tests/events.test.ts > POST /api/events > rejects empty category 67ms
 ✓ tests/events.test.ts > POST /api/events > rejects overlong category 58ms
 ✓ tests/events.test.ts > POST /api/events > rejects category with symbols 61ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 61ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 56ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 57ms
 ✓ tests/events.test.ts > custom categories > accepts a category beyond the suggested four and normalises it 77ms
 ✓ tests/events.test.ts > custom categories > can be set when updating an event 120ms
 ✓ tests/events.test.ts > custom categories > is searchable, case-insensitively 104ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 106ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 105ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 115ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 193ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 146ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 147ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 175ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 178ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 145ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 152ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 156ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 109ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 74ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 98ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 187ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 99ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 143ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 426ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 243ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 281ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 29ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 15ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 18ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 467ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 541ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 140ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 34ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 273ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 50ms
 Test Files  5 passed (5)
      Tests  73 passed (73)
   Start at  00:39:46
   Duration  43.03s (import 48%, tests 45%, setup 4%, transform 2%, worker 2%)
     Import  32 modules were evaluated 105 times · 12.30s total, 48% of tracked time
             ~8.55s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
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
