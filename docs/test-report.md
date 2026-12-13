# Test report

Generated on 2026-12-13 08:50 UTC by running the suites below with the verbose reporter. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npx vitest run --coverage --reporter=verbose`

```text

 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8

 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 326ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 142ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 117ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 98ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 101ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 107ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 109ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 120ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 111ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 100ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 85ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 263ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 217ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 140ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 92ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 516ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 158ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 144ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 137ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 294ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 308ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 212ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 173ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 214ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 544ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 270ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 130ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > tells the client how many seats were requested and how many are left 109ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > rejects a booking whose total is too large to store, with a clear error and no seat change 131ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > does not list an event at the exact moment it starts, since it can no longer be booked 99ms
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 166ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 71ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 141ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 74ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 99ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 93ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 136ms
 ✓ tests/events.test.ts > POST /api/events > rejects empty category 70ms
 ✓ tests/events.test.ts > POST /api/events > rejects overlong category 54ms
 ✓ tests/events.test.ts > POST /api/events > rejects category with symbols 61ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 53ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 57ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 60ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 60ms
 ✓ tests/events.test.ts > custom categories > accepts a category beyond the suggested four and normalises it 77ms
 ✓ tests/events.test.ts > custom categories > can be set when updating an event 112ms
 ✓ tests/events.test.ts > custom categories > is searchable, case-insensitively 104ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 110ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 130ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 117ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 142ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 120ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 143ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 254ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 405ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 166ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 118ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 146ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 127ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 129ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 131ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 173ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 85ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 71ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 388ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 220ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 241ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 36ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 20ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 19ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 462ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 668ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > describes the seat map: rows of labelled seats sized to the event, none taken yet 194ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > lays out halls as straight rows facing the stage 99ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > lays out sports events as a stadium bowl: rings around the pitch that grow outward 83ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > books a stadium seat by its ring label 170ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > returns 404 for an unknown event 96ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > falls back to general admission for very large events 83ms
 ✓ tests/seats.test.ts > booking chosen seats > books exactly the chosen seats and shows them as taken to everyone 143ms
 ✓ tests/seats.test.ts > booking chosen seats > keeps the map the same size after bookings (taken seats still count toward the hall) 137ms
 ✓ tests/seats.test.ts > booking chosen seats > refuses a seat someone else already holds, and leaves seats unchanged 158ms
 ✓ tests/seats.test.ts > booking chosen seats > lets only one of two people racing for the same seat win 280ms
 ✓ tests/seats.test.ts > booking chosen seats > requires one seat per ticket 222ms
 ✓ tests/seats.test.ts > booking chosen seats > rejects seats that are not on the map, or the same seat twice 131ms
 ✓ tests/seats.test.ts > booking without choosing seats (the brief's { tickets } contract) > assigns the best free seats automatically, skipping taken ones 150ms
 ✓ tests/seats.test.ts > cancelling frees the seats > makes the seats bookable again 304ms
 ✓ tests/seats.test.ts > cancelling frees the seats > still lists the seats on the cancelled booking for the record 232ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects a correctly signed token that has no expiry 177ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects a token signed with a different HMAC algorithm 63ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects an unknown role instead of quietly treating it as USER 63ms
 ✓ tests/security.test.ts > JWT verification is strict > reads a numeric JWT_EXPIRES_IN as seconds, not milliseconds 18ms
 ✓ tests/security.test.ts > JWT verification is strict > refuses to sign with a short, guessable secret 7ms
 ✓ tests/security.test.ts > login and registration hardening > still runs a bcrypt comparison for an unknown email, so timing does not reveal which emails exist 255ms
 ✓ tests/security.test.ts > login and registration hardening > rejects passwords longer than the 72 bytes bcrypt actually uses 23ms
 ✓ tests/security.test.ts > login and registration hardening > answers 409, not 500, when the same email registers twice at the same moment 670ms
 ✓ tests/security.test.ts > login and registration hardening > rate-limits repeated login attempts and marks auth responses as uncacheable 685ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 223ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 33ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 198ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 24ms

 Test Files  7 passed (7)
      Tests  100 passed (100)
   Start at  14:18:57
   Duration  58.97s (import 50%, tests 43%, setup 3%, transform 2%, worker 2%)

     Import  36 modules were evaluated 153 times · 19.55s total, 50% of tracked time
             ~14.95s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.52 |     85.8 |   98.91 |   97.36 |                   
 src/config        |   83.33 |    57.14 |      80 |      90 |                   
  env.ts           |   83.33 |    57.14 |      80 |      90 | 26                
 src/middleware    |     100 |       95 |     100 |     100 |                   
  errorHandler.ts  |     100 |       90 |     100 |     100 | 16                
 src/services      |   95.21 |    85.98 |     100 |   95.83 |                   
  authService.ts   |   95.23 |    91.66 |     100 |   93.33 | 49                
  ...ingService.ts |   93.75 |    77.08 |     100 |   94.52 | 81-82,137-138     
  eventService.ts  |   96.66 |    93.75 |     100 |   96.15 | 32                
  seatMap.ts       |   96.96 |    85.71 |     100 |     100 | 33                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 96.52% ( 306/317 )
Branches     : 85.8% ( 133/155 )
Functions    : 98.91% ( 91/92 )
Lines        : 97.36% ( 259/266 )
================================================================================
```

## Frontend: `cd frontend && npx vitest run --reporter=verbose`

```text

 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/frontend

 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 293ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 563ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 75ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 242ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 149ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > offers the suggested categories plus a Custom option 578ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > shows every seat, with taken seats disabled 570ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > asks for seats first, then totals the chosen seats 297ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > marks selected seats and reports clicks 213ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > unselects a seat when it is clicked again 214ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for concert 85ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for theatre 29ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for conference 27ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for sports 35ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > stadium bowl > places every seat around the pitch, with taken seats unavailable 105ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > stadium bowl > selects seats by click or keyboard, but never a taken one 232ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > confirms with the ticket count and the exact seats 332ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > refreshes the map and drops a seat someone else just took 318ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > submits a typed custom category 2139ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > opens in Custom mode when editing an event with a custom category 75ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 513ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 160ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 30ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 35ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 62ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 199ms
 ✓ src/lib/theme.test.ts > themeStore > follows the system preference until the user picks a theme 10ms
 ✓ src/lib/theme.test.ts > themeStore > remembers the user's choice over the system preference 2ms
 ✓ src/lib/theme.test.ts > applyTheme > toggles the dark class and color-scheme on the root element 35ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 504ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 47ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 38ms
 ✓ src/lib/api.test.ts > api error handling > surfaces the API error message 30ms
 ✓ src/lib/api.test.ts > api error handling > explains that the server is down when a proxy answers with a bare 502 5ms
 ✓ src/lib/api.test.ts > api error handling > explains a network failure 3ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session across browser restarts when "remember me" is on 14ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session only for this browser session when "remember me" is off 2ms
 ✓ src/lib/session.test.ts > sessionStore > replaces a previous session stored in the other place 2ms
 ✓ src/lib/session.test.ts > sessionStore > clears both places on logout 2ms
 ✓ src/lib/session.test.ts > sessionStore > ignores corrupted stored data 2ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 9ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 3ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 1ms
 ✓ src/lib/eventRules.test.ts > bookability > lets a single booking take every seat left, with no extra cap 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 1ms
 ✓ src/lib/countdown.test.ts > countdown > says Today or Tomorrow by calendar day, not by 24-hour blocks 6ms
 ✓ src/lib/countdown.test.ts > countdown > counts whole days further out 3ms
 ✓ src/lib/countdown.test.ts > countdown > marks events that have already started 1ms
 ✓ src/lib/adminFilters.test.ts > stockStatus > labels events as sold out, selling fast or on sale 7ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > returns everything when no filter is set 7ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > matches the query against name, code and venue, ignoring case 2ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > filters by stock status and category together 1ms

 Test Files  11 passed (11)
      Tests  54 passed (54)
   Start at  14:20:06
   Duration  42.36s (environment 71%, setup 17%, tests 8%, import 4%, transform 1%)

Environment  jsdom was created 11 times · 76.04s total, 71% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
