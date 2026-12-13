# Test report

Generated on 2026-12-13 10:04 UTC by running the suites below with the verbose reporter. Output is pasted verbatim (ANSI colours stripped).

## Backend: `cd backend && npx vitest run --coverage --reporter=verbose`

```text

 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/backend
      Coverage enabled with v8

 ✓ tests/bookings.test.ts > POST /api/events/:id/book > books tickets, decrements seats and records a confirmed booking 518ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat 199ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged 142ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged 110ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged 128ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged 130ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects a missing count and leaves seats unchanged 140ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 138ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 142ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 109ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > requires authentication 116ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > never oversells when bookings race for the last seats 326ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/book > keeps the total at the price paid, even if the event price changes later 305ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > lets an admin add seats 180ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > forbids regular users 119ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":0} 117ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":-5} 117ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {"seats":2.5} 145ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > rejects {} 175ms
 ✓ tests/bookings.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 132ms
 ✓ tests/bookings.test.ts > GET /api/bookings/me > lists only the caller's bookings, newest first, with event details 525ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event 676ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > does not let another user cancel it 219ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 253ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > only returns the seats once when two cancellations race 287ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > cannot cancel once the event has started 184ms
 ✓ tests/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 124ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > tells the client how many seats were requested and how many are left 127ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > rejects a booking whose total is too large to store, with a clear error and no seat change 166ms
 ✓ tests/bookings.test.ts > booking edge cases found in review > does not list an event at the exact moment it starts, since it can no longer be booked 144ms
 ✓ tests/events.test.ts > authentication guard > rejects requests without a token 184ms
 ✓ tests/events.test.ts > authentication guard > rejects a tampered token 63ms
 ✓ tests/events.test.ts > POST /api/events > lets an admin create an event and returns it with an id 133ms
 ✓ tests/events.test.ts > POST /api/events > forbids regular users 72ms
 ✓ tests/events.test.ts > POST /api/events > rejects a duplicate event code, case-insensitively 103ms
 ✓ tests/events.test.ts > POST /api/events > treats a code with surrounding spaces as the same code 106ms
 ✓ tests/events.test.ts > POST /api/events > gives a clear 409, never a 500, when two admins create the same code at once 134ms
 ✓ tests/events.test.ts > POST /api/events > rejects empty category 70ms
 ✓ tests/events.test.ts > POST /api/events > rejects overlong category 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects category with symbols 55ms
 ✓ tests/events.test.ts > POST /api/events > rejects negative price 54ms
 ✓ tests/events.test.ts > POST /api/events > rejects fractional seats 64ms
 ✓ tests/events.test.ts > POST /api/events > rejects invalid date 60ms
 ✓ tests/events.test.ts > POST /api/events > rejects missing name 57ms
 ✓ tests/events.test.ts > custom categories > accepts a category beyond the suggested four and normalises it 70ms
 ✓ tests/events.test.ts > custom categories > can be set when updating an event 110ms
 ✓ tests/events.test.ts > custom categories > is searchable, case-insensitively 98ms
 ✓ tests/events.test.ts > GET /api/events > lists only upcoming events, soonest first 125ms
 ✓ tests/events.test.ts > GET /api/events/search > matches name case-insensitively 105ms
 ✓ tests/events.test.ts > GET /api/events/search > matches venue partially 119ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by category 107ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by price range (inclusive) 108ms
 ✓ tests/events.test.ts > GET /api/events/search > filters by date range 114ms
 ✓ tests/events.test.ts > GET /api/events/search > combines filters 130ms
 ✓ tests/events.test.ts > GET /api/events/search > rejects a price range where min exceeds max 125ms
 ✓ tests/events.test.ts > PUT /api/events/:id > lets an admin update an event partially 417ms
 ✓ tests/events.test.ts > PUT /api/events/:id > rejects changing the code to one another event uses 207ms
 ✓ tests/events.test.ts > PUT /api/events/:id > gives a clear 409 when two updates race to take the same code 200ms
 ✓ tests/events.test.ts > PUT /api/events/:id > allows keeping the event's own code 117ms
 ✓ tests/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event 79ms
 ✓ tests/events.test.ts > PUT /api/events/:id > forbids regular users 65ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > lets an admin delete an event 115ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > forbids regular users 65ms
 ✓ tests/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event 121ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > describes the seat map: rows of labelled seats sized to the event, none taken yet 227ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > lays out halls as straight rows facing the stage 90ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > lays out sports events as a stadium bowl: rings around the pitch that grow outward 83ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > books a stadium seat by its ring label 167ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > returns 404 for an unknown event 91ms
 ✓ tests/seats.test.ts > GET /api/events/:id/seats > falls back to general admission for very large events 64ms
 ✓ tests/seats.test.ts > booking chosen seats > books exactly the chosen seats and shows them as taken to everyone 128ms
 ✓ tests/seats.test.ts > booking chosen seats > keeps the map the same size after bookings (taken seats still count toward the hall) 130ms
 ✓ tests/seats.test.ts > booking chosen seats > refuses a seat someone else already holds, and leaves seats unchanged 165ms
 ✓ tests/seats.test.ts > booking chosen seats > lets only one of two people racing for the same seat win 200ms
 ✓ tests/seats.test.ts > booking chosen seats > requires one seat per ticket 160ms
 ✓ tests/seats.test.ts > booking chosen seats > rejects seats that are not on the map, or the same seat twice 181ms
 ✓ tests/seats.test.ts > booking without choosing seats (the brief's { tickets } contract) > assigns the best free seats automatically, skipping taken ones 174ms
 ✓ tests/seats.test.ts > cancelling frees the seats > makes the seats bookable again 242ms
 ✓ tests/seats.test.ts > cancelling frees the seats > still lists the seats on the cancelled booking for the record 161ms
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 431ms
 ✓ tests/auth.test.ts > POST /api/auth/register > always registers as USER, even if the client asks for ADMIN 284ms
 ✓ tests/auth.test.ts > POST /api/auth/register > normalises the email so the same address cannot register twice 308ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error 64ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error 21ms
 ✓ tests/auth.test.ts > POST /api/auth/register > rejects short password with a validation error 31ms
 ✓ tests/auth.test.ts > POST /api/auth/login > returns a signed token carrying the user id and role 688ms
 ✓ tests/auth.test.ts > POST /api/auth/login > gives the same error for a wrong password and an unknown email 755ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects a correctly signed token that has no expiry 109ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects a token signed with a different HMAC algorithm 158ms
 ✓ tests/security.test.ts > JWT verification is strict > rejects an unknown role instead of quietly treating it as USER 31ms
 ✓ tests/security.test.ts > JWT verification is strict > reads a numeric JWT_EXPIRES_IN as seconds, not milliseconds 12ms
 ✓ tests/security.test.ts > JWT verification is strict > refuses to sign with a short, guessable secret 6ms
 ✓ tests/security.test.ts > login and registration hardening > still runs a bcrypt comparison for an unknown email, so timing does not reveal which emails exist 568ms
 ✓ tests/security.test.ts > login and registration hardening > rejects passwords longer than the 72 bytes bcrypt actually uses 42ms
 ✓ tests/security.test.ts > login and registration hardening > answers 409, not 500, when the same email registers twice at the same moment 792ms
 ✓ tests/security.test.ts > login and registration hardening > rate-limits repeated login attempts and marks auth responses as uncacheable 1079ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > is zero when nothing has been booked 628ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > counts today's bookings, revenue and seats sold 472ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > leaves out cancelled bookings 491ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > keeps earlier bookings in revenue but not in today 1017ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > counts seats sold only for events still to come 244ms
 ✓ tests/stats.test.ts > GET /api/bookings/stats > is admin only 483ms
 ✓ tests/errorHandling.test.ts > error handling > answers malformed JSON with a 400, not a crash 241ms
 ✓ tests/errorHandling.test.ts > error handling > hides unexpected errors behind a generic 500 36ms
 ✓ tests/health.test.ts > GET /api/health > reports the API is up 3933ms
 ✓ tests/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes 76ms

 Test Files  8 passed (8)
      Tests  106 passed (106)
   Start at  15:31:05
   Duration  97.81s (import 50%, tests 43%, setup 3%, transform 2%, worker 1%)

     Import  37 modules were evaluated 174 times · 30.06s total, 50% of tracked time
             ~23.67s faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    96.6 |    86.58 |   98.93 |   97.43 |                   
 src/config        |   83.33 |    57.14 |      80 |      90 |                   
  env.ts           |   83.33 |    57.14 |      80 |      90 | 26                
 src/middleware    |     100 |       95 |     100 |     100 |                   
  errorHandler.ts  |     100 |       90 |     100 |     100 | 16                
 src/services      |   95.33 |    87.06 |     100 |   95.97 |                   
  authService.ts   |   95.23 |    91.66 |     100 |   93.33 | 49                
  ...ingService.ts |   94.05 |     80.7 |     100 |   94.87 | 81-82,137-138     
  eventService.ts  |   96.66 |    93.75 |     100 |   96.15 | 32                
  seatMap.ts       |   96.96 |    85.71 |     100 |     100 | 33                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 96.6% ( 313/324 )
Branches     : 86.58% ( 142/164 )
Functions    : 98.93% ( 93/94 )
Lines        : 97.43% ( 266/273 )
================================================================================
```

## Frontend: `cd frontend && npx vitest run --reporter=verbose`

```text

 RUN  v5.1.2 C:/Users/saiteja/Desktop/Incubyte Assessment/frontend

 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > offers the suggested categories plus a Custom option 4520ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > shows the box-office numbers from the stats 528ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total 312ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > counts sold-out and selling-fast events as needing attention 137ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change and stops at the seats available 739ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > does not go below one ticket 91ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > offers the admin actions 492ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > sends Add seats to selling-fast events when nothing is sold out 71ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > features the next event with its own category's photo 121ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > shows a dash for the numbers when stats could not be loaded 45ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > confirms with the chosen ticket count 211ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > sums up today's sales in the subtitle 81ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > submits a typed custom category 2851ms
 ✓ src/components/EventFormDialog.test.tsx > EventFormDialog category > opens in Custom mode when editing an event with a custom category 83ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error and stays open when booking fails 216ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > says all is well when no event needs attention 117ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > badges Add seats with the number of events that need seats 82ms
 ✓ src/components/AdminHero.test.tsx > AdminHero > shows how much of the house is sold 90ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > asks for seats first, then totals the chosen seats 334ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > unselects a seat when it is clicked again 189ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > confirms with the ticket count and the exact seats 327ms
 ✓ src/components/BookingDialog.test.tsx > BookingDialog with a seat map > refreshes the map and drops a seat someone else just took 223ms
 ✓ src/components/UserHero.test.tsx > UserHero > shows what is on sale 327ms
 ✓ src/components/UserHero.test.tsx > UserHero > counts only your confirmed tickets for events still to come 158ms
 ✓ src/components/UserHero.test.tsx > UserHero > counts down to your soonest booked event 79ms
 ✓ src/components/UserHero.test.tsx > UserHero > says when nothing is booked yet 55ms
 ✓ src/components/UserHero.test.tsx > UserHero > shows a dash when your bookings could not be loaded 97ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > shows every seat, with taken seats disabled 508ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > marks selected seats and reports clicks 165ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for concert 46ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for theatre 39ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for conference 25ms
 ✓ src/components/UserHero.test.tsx > UserHero > offers exploring events and your bookings 389ms
 ✓ src/components/UserHero.test.tsx > UserHero > features the next event on sale with its own category's photo 222ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > draws the right front of house for sports 39ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > stadium bowl > places every seat around the pitch, with taken seats unavailable 67ms
 ✓ src/components/SeatPicker.test.tsx > SeatPicker > stadium bowl > selects seats by click or keyboard, but never a taken one 340ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 709ms
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook with the event when Book is pressed 174ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 32ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event has already started 20ms
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left 25ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session across browser restarts when "remember me" is on 14ms
 ✓ src/lib/session.test.ts > sessionStore > keeps the session only for this browser session when "remember me" is off 2ms
 ✓ src/lib/session.test.ts > sessionStore > replaces a previous session stored in the other place 1ms
 ✓ src/lib/session.test.ts > sessionStore > clears both places on logout 3ms
 ✓ src/lib/session.test.ts > sessionStore > ignores corrupted stored data 3ms
 ✓ src/lib/theme.test.ts > themeStore > follows the system preference until the user picks a theme 12ms
 ✓ src/lib/theme.test.ts > themeStore > remembers the user's choice over the system preference 3ms
 ✓ src/lib/theme.test.ts > applyTheme > toggles the dark class and color-scheme on the root element 23ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows tickets, total paid and a Confirmed status 198ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers Cancel on a confirmed upcoming booking 352ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel on a cancelled booking 69ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 82ms
 ✓ src/lib/countdown.test.ts > countdown > says Today or Tomorrow by calendar day, not by 24-hour blocks 6ms
 ✓ src/lib/countdown.test.ts > countdown > counts whole days further out 1ms
 ✓ src/lib/countdown.test.ts > countdown > marks events that have already started 1ms
 ✓ src/lib/api.test.ts > api error handling > surfaces the API error message 27ms
 ✓ src/lib/api.test.ts > api error handling > explains that the server is down when a proxy answers with a bare 502 4ms
 ✓ src/lib/api.test.ts > api error handling > explains a network failure 2ms
 ✓ src/lib/eventRules.test.ts > bookability > is bookable when seats remain and the event is in the future 11ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable when sold out 5ms
 ✓ src/lib/eventRules.test.ts > bookability > is not bookable once the event has started, even with seats left 34ms
 ✓ src/lib/eventRules.test.ts > bookability > lets a single booking take every seat left, with no extra cap 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > allows cancelling a confirmed booking before the event 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling an already-cancelled booking 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > disallows cancelling once the event has started 5ms
 ✓ src/lib/dashboard.test.ts > accentImages > picks photos from other categories than the featured event 7ms
 ✓ src/lib/dashboard.test.ts > accentImages > never repeats the main photo or itself, and fills up with defaults 4ms
 ✓ src/lib/dashboard.test.ts > accentImages > works with nothing on sale 1ms
 ✓ src/lib/adminFilters.test.ts > stockStatus > labels events as sold out, selling fast or on sale 10ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > returns everything when no filter is set 3ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > matches the query against name, code and venue, ignoring case 2ms
 ✓ src/lib/adminFilters.test.ts > filterAdminEvents > filters by stock status and category together 2ms

 Test Files  14 passed (14)
      Tests  74 passed (74)
   Start at  15:32:55
   Duration  55.04s (environment 61%, setup 19%, tests 11%, import 7%, transform 1%)

Environment  jsdom was created 14 times · 89.32s total, 61% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```
