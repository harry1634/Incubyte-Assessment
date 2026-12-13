# TicketHub: Event Ticket Booking System

A full-stack event ticketing app, built test-first. Users browse and search upcoming concerts, conferences, sports and theatre, book tickets, and cancel them before the event starts. Admins create, edit and delete events and add seats.

| | |
|---|---|
| **Backend** | Node.js · TypeScript · Express · Prisma · SQLite · JWT · Zod |
| **Frontend** | React 19 · TypeScript · Tailwind CSS v4 · React Router · Vite |
| **Testing** | Vitest · Supertest (API, against a real SQLite DB) · Testing Library (UI) |
| **Tests** | **180 passing** (106 API + 74 UI) · **97% line coverage** on the backend. See [test report](docs/test-report.md) |

---

## Contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Getting started](#getting-started)
4. [Running the tests](#running-the-tests)
5. [API reference](#api-reference)
6. [Architecture and design decisions](#architecture-and-design-decisions)
7. [How the business rules are enforced](#how-the-business-rules-are-enforced)
8. [Development process (TDD)](#development-process-tdd)
9. [My AI Usage](#my-ai-usage)

---

## Features

**For everyone**
- Register and log in (JWT). Sessions survive refresh, and an expired token logs you out cleanly.
- A dashboard of upcoming events, soonest first, shown as ticket-style cards with live seat counts and a "Only 3 left!" warning when stock is low.
- Search by name as you type (debounced), filter by category chips, and open a filter panel for **venue, date range and price range**.
- **Pick your seats on a map.** The Book dialog shows the venue and lets you choose seats, with a live total. The map faces a stage, a theatre curtain or a screen, depending on the category, and has rows A, B, C… with aisles. **Sports events get a round stadium bowl**: rings of seats around the pitch, split into North, East, South and West stands by gangways. Taken seats are greyed out. If someone grabs a seat while you are choosing, the booking is refused, the map refreshes and you keep your other picks. Every seat is a keyboard-operable button with a label such as "Seat C7, taken".
- **A seat has exactly one holder.** Booking just a ticket count still works as the brief describes: the server assigns the first free seats. Venues larger than 1,500 seats are general admission, with a ticket stepper instead of a map. The button is disabled with a clear label when the event is **Sold out** or has **Already started**.
- **My bookings**, split into *Upcoming* and *Past & cancelled* tabs. Each booking is a tear-off ticket with a countdown ("Tomorrow", "In 4 days"), a booking reference and the price per ticket. Each ticket shows its seats. A banner shows your next event, stats cover tickets held, spend and cancellations, and **Cancel** asks for confirmation first.

**For admins**
- An admin console listing every upcoming event, with **create, edit, delete** and **add seats**. It shows live stats (open seats, unsold seat value, events that need attention), search by name, code or venue, status tabs (On sale / Selling fast / Sold out) with counts, and category chips. Sold-out rows put **Release seats** first.
- **Custom categories:** the brief lists categories as examples ("e.g., concert, conference, sports, theatre"), so the event form offers those four plus **Custom…** (for example "Stand-up Comedy"). A custom category gets its own badge, search chip and category tile automatically.
- Server-side rules such as duplicate event codes appear inline in the form, in plain language.

**Quality details**
- One consistent error contract, `{ error: { code, message, details? } }`, so the UI can branch on `code` and show `message`.
- Accessible modals (Escape, backdrop click, focus moved inside, scroll lock), `aria-live` toasts, and labelled controls.
- Responsive layout from mobile to desktop. Loading, empty and error states on every page.
- **Light and dark themes:** a day/night switch (a sun that turns into a moon, clouds by day and twinkling stars by night) in the navbar and on the login page. Where the browser supports view transitions, the new theme spreads out in a circle from the switch. The choice is saved, follows the OS setting until you pick one, and is applied before first paint, so the page never flashes the wrong colours. Dark mode remaps the colour palette in one CSS block instead of adding `dark:` classes to every component.
- A photo-led design: each event card shows a photo for its category. Photos are from Unsplash, with credits in `frontend/public/images/CREDITS.md`.

## Screenshots

> Captured from the running app (`docs/screenshots/`).

| Login | Events dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Events](docs/screenshots/events.png) |
| **Seat selection** | **My bookings** |
| ![Booking](docs/screenshots/booking.png) | ![My bookings](docs/screenshots/my-bookings.png) |
| **Admin console** | **Mobile** |
| ![Admin](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

**Dark theme**

![Events dashboard in the dark theme](docs/screenshots/events-dark.png)

**Stadium seating** (sports events): rings of seats around the pitch, in four stands.

![Stadium bowl seat map for a sports event](docs/screenshots/stadium.png)

## Getting started

**Prerequisites:** Node.js 20+ and npm. No database server is needed: SQLite runs from a file.

### 1. Backend (API on http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npx prisma db push          # creates dev.db from the Prisma schema
npm run db:seed             # creates the admin account and demo events
npm run dev
```

### 2. Frontend (SPA on http://localhost:5173)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the backend, so no CORS setup is needed.

### Accounts

| Role | How to get one |
|---|---|
| **Admin** | `admin@example.com` / `Admin@12345` (created by the seed; change via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`) |
| **User** | Register from the app. Registration always creates a regular user: a client cannot make itself an admin. |

The seed includes a nearly sold-out event (3 seats) and a sold-out one, so every UI state can be seen straight away.

### Environment variables (`backend/.env`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite file. `?connection_limit=1` is intentional (see [design decisions](#architecture-and-design-decisions)) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing key (at least 32 characters; the API refuses shorter ones) and lifetime (`1d`, `12h`, or plain seconds such as `3600`) |
| `AUTH_RATE_LIMIT` | Login/register attempts allowed per IP per 15 minutes (default 20) |
| `PORT`, `CLIENT_ORIGIN` | API port and the origin allowed by CORS |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credentials for the seeded admin |

To run on **PostgreSQL**, change `provider` in `prisma/schema.prisma` to `"postgresql"` and point `DATABASE_URL` at your database. No application code changes.

## Running the tests

```bash
cd backend  && npm test             # 106 API tests against a real SQLite test DB
cd backend  && npm run test:coverage
cd frontend && npm test             # 74 component, seat-picker, dashboard, domain-rule, session, theme, admin-filter, countdown and API-client tests
```

The backend suite uses a separate `test.db` and truncates tables before every test, so tests are isolated and repeatable. The full verbatim output is in **[docs/test-report.md](docs/test-report.md)**.

## API reference

All endpoints except auth need `Authorization: Bearer <token>`. 🔒 = admin only.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/events` | Upcoming events, soonest first |
| GET | `/api/events/search` | Query: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` (all optional, combinable) |
| POST 🔒 | `/api/events` | Create an event |
| PUT 🔒 | `/api/events/:id` | Partial update |
| DELETE 🔒 | `/api/events/:id` | Delete an event (and its bookings) |
| GET | `/api/events/:id/seats` | Seat map: `{ generalAdmission, layout ('rows'\|'bowl'), totalSeats, seatsAvailable, rows: [{ label, seats }], taken }` |
| POST | `/api/events/:id/book` | `{ "tickets": 2 }` → booking with auto-assigned seats, or `{ "tickets": 2, "seats": ["C7", "C8"] }` for chosen seats |
| POST 🔒 | `/api/events/:id/add-seats` | `{ "seats": 50 }` → updated event |
| GET | `/api/bookings/me` | The caller's bookings, newest first |
| GET 🔒 | `/api/bookings/stats` | Dashboard numbers: `{ bookingsToday, ticketsToday, revenueToday, revenue, seatsSold }` (confirmed bookings only) |
| POST | `/api/bookings/:id/cancel` | Cancel your own booking |

**Event:** `id, code, name, venue, category (suggested: concert|conference|sports|theatre, or any custom label up to 40 chars), dateTime, ticketPrice, seatsAvailable, description`
**Booking:** `id, tickets, seats, totalPrice, status (CONFIRMED|CANCELLED), bookedAt, cancelledAt, event`

**Error codes:** `VALIDATION_ERROR` (400), `INVALID_JSON` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `INVALID_SEAT` (400), `EMAIL_TAKEN`, `EVENT_CODE_TAKEN`, `NOT_ENOUGH_SEATS`, `SEAT_TAKEN` (409, `details.seats` lists them), `EVENT_ALREADY_STARTED`, `ALREADY_CANCELLED` (409).

## Architecture and design decisions

```
backend/src
├── app.ts                 # createApp(): wiring only, no listen(), so tests drive it in-process
├── routes/                # HTTP layer: parse input with Zod, call a service, shape the status code
├── services/              # Business rules: auth, tokens, events, bookings
├── middleware/            # requireAuth, requireAdmin, error handler
├── validation/            # Zod schemas: the single source of input rules
├── errors/AppError.ts     # Domain error carrying HTTP status and a stable code
└── utils/                 # money (cents ↔ decimal), asyncHandler

frontend/src
├── lib/                   # api client, types, eventRules (bookability/canCancel), formatting
├── auth/                  # AuthContext: session state and auto-logout on 401
├── components/            # EventCard, BookingDialog, BookingCard, SearchFilters, dialogs, ui kit
└── pages/                 # Auth, Events, My bookings, Admin
```

Decisions worth calling out:

- **No overselling, even under concurrency.** Booking does not "read seats, check, then write". Its first statement is a guarded conditional update: `UPDATE event SET seats = seats - n WHERE id = ? AND seats >= n AND dateTime > now`. If two requests race for the last seats, the loser updates zero rows and is rejected. The row is read only afterwards, to explain *why* (sold out, started or missing). Cancellation uses the same pattern (`WHERE status = 'CONFIRMED' AND userId = ?`), so racing cancels return the seats exactly once. Both behaviours have tests that fire parallel requests.
- **One holder per seat, enforced by the database.** Each held seat is a `BookedSeat` row with a unique index on `(eventId, seat)`. Booking runs in one transaction: the guarded seat-count decrement, then the seat claim. If two people race for the same seat, the second insert violates the index and maps to `SEAT_TAKEN` (409), which rolls back the decrement too. A test fires both requests at once and expects exactly one 201 and one 409. Cancelling deletes the rows, freeing the seats, while the booking keeps its seat labels as a record.
- **Seat maps are derived, not stored.** A map's size is the seats still available plus the seats held, so admin edits such as **add seats** just extend the map. Rows are sized to stay roughly twice as wide as they are deep, and sports venues are laid out in rings (24 seats in the first ring, six more in each ring outward). The API returns the same layout the UI draws, so seat labels always match.
- **`connection_limit=1` on SQLite.** The concurrency test first failed with lock timeouts: Prisma's parallel interactive transactions on separate SQLite connections block each other. SQLite has a single writer anyway, so one pooled connection makes transactions queue instead of colliding. On PostgreSQL the conditional update alone is enough, because of row-level locks.
- **Money as integer cents.** Stored as `ticketPriceCents` / `totalPriceCents` to avoid floating-point drift; the API exposes decimal amounts.
- **Price frozen at booking.** `totalPrice` is computed from the price at the moment of booking. A test changes the event price afterwards and checks that the booking total is unchanged.
- **Case-insensitive uniqueness.** Event codes are normalised to upper case and emails to lower case before they hit the unique index, so `dup-1` and `DUP-1` collide as users would expect.
- **Security by default.** Roles cannot be self-assigned. Login returns the same error for an unknown email and a wrong password, and always runs a bcrypt comparison (against a dummy hash when the email is unknown), so neither the message nor the response time reveals which accounts exist. Passwords are bcrypt-hashed and capped at bcrypt's 72-byte limit. JWTs are pinned to HS256 and must carry an expiry, a subject and a known role. The secret must be at least 32 characters. Login and register are rate-limited per IP (429 `TOO_MANY_REQUESTS`) and sent with `Cache-Control: no-store`. Unexpected errors return a generic 500 with no internals, and a test enforces this.
- **Overflow-safe totals.** Money columns are 32-bit integers of paise. A booking whose total would not fit is refused with `BOOKING_TOO_LARGE` (400) inside the transaction, so the seat decrement rolls back instead of the request failing with a 500.
- **Deliberate trade-offs (documented, not oversights).** Cancelling someone else's booking returns **403**, as the brief's "only the owner can cancel" rule implies, rather than hiding the booking behind a 404. Deleting an event removes its bookings (the admin UI warns first). Tokens are stateless, so a demoted admin keeps access until the token expires (there is no role-management feature in scope). Lists are not paginated, because the brief does not ask for it and the data set is small. Duplicate-email registration answers 409, which reveals that an account exists; hiding it would need an email-verification flow.
- **Admins can book too, on purpose.** The brief marks only event create/update/delete and add-seats as admin-only; booking is listed as "Protected", so any logged-in account may book, as box-office staff do in real systems. Bookings belong to the account that made it, so an admin's bookings never affect anyone else's.
- **Rules in two places, one source of truth.** The UI mirrors the booking rules (`bookability`, `canCancel`) so it can disable buttons up front, but the API enforces every rule independently and the UI shows the server's message when they disagree.

## How the business rules are enforced

| Rule from the brief | Where | Proven by |
|---|---|---|
| Unique event code (create and update) | Codes normalised (trimmed, upper-cased); the DB unique index is the guard, and its violation maps to `EVENT_CODE_TAKEN` (409) | `events.test.ts`: duplicate on create and update, case and whitespace variants, keeping own code allowed, and concurrent creates/updates racing for one code (409, never 500) |
| Tickets: whole number ≥ 1, ≤ seats available; seats unchanged on failure | `bookingSchemas` + guarded update | `bookings.test.ts`: zero, negative, fractional, string, missing, too many, and the concurrent race |
| No booking past events | Guarded update `dateTime > now` | `rejects booking an event that has already started` |
| Booking record (user, event, tickets, total at time of booking, booked at, status) | `Booking` model + `bookTickets` | `books tickets…`, `keeps the total at the price paid…` |
| Cancel: owner only, before start, returns seats, not twice | `cancelBooking` guarded update | Five cancellation tests, including a concurrent double-cancel |
| Admin-only writes | `requireAdmin` | A 403 test on every admin endpoint |
| A chosen seat cannot be booked by anyone else | Unique index on `(eventId, seat)` inside the booking transaction | `seats.test.ts`: taken seat refused with the seat named, concurrent race for one seat, cancel frees the seat, invalid and duplicate seats rejected |

## Development process (TDD)

The commit history follows **red → green → refactor**. Each feature starts with a `test:` commit containing failing tests, then a `feat:` commit that makes them pass, plus `refactor:` commits where the design improved with tests staying green:

```
test: specify registration and login behaviour (red)
feat: implement registration and login with JWT (green)
test: specify event CRUD, search and admin authorisation (red)
feat: implement event CRUD, search and auth/admin guards (green)
refactor: push event search filters down into the database query
test: specify booking, add-seats, my-bookings and cancellation rules (red)
feat: implement booking, add-seats, my-bookings and cancellation (green)
test(web): …booking UI rules (red)  →  feat(web): … (green)
```

`git log --oneline` shows the full history.

## My AI Usage

I used AI throughout this project and I want to be clear about where and how. The conversations I can share are in [`prompts/`](prompts/), and every commit where AI helped carries a `Co-Authored-By` trailer.

### AI tools used

| Tool | Used for |
|---|---|
| **Claude Code** (Anthropic, model Claude Opus 5.5), run as an agent in VS Code with access to the terminal and the repository | Building the project with me: stack choice, failing tests first, the implementation, debugging, refactoring, the React UI and the documentation |
| **Claude** (Anthropic), in the claude.ai web app | Brainstorming ideas and design discussion. Shared chat: [`prompts/claude-chat.md`](prompts/claude-chat.md) |
| **ChatGPT** (OpenAI) | An independent review of the finished code: business rules, concurrency, authentication security and API design. Transcript: [`prompts/chatgpt.md`](prompts/chatgpt.md) |

### How I used them

**1. Planning and stack (Claude Code).** It checked my machine first (no PostgreSQL or Docker installed) and suggested SQLite through Prisma, which the brief allows and which lets a reviewer run the project with zero setup. The schema is written so that moving to Postgres means changing one line. The backend is layered as routes → services, with validation schemas in front, so each business rule lives in one place.

**2. Writing the tests first (Claude Code).** For each feature the failing tests were written and committed before the implementation. I made sure the tests encode *every* business rule from the brief, including the edge cases that are easy to miss: fractional and string ticket counts, keeping seats unchanged on rejection, price frozen at booking time, case-insensitive duplicate codes, and identical login errors to prevent account enumeration.

**3. Debugging a real concurrency bug (Claude Code).** I asked for a test that fires parallel bookings at the last seats. It failed with Prisma "socket timeout" errors. Instead of raising the timeout, we got the underlying error, found that parallel SQLite transactions were blocking each other's locks, restructured booking and cancellation to "write first, diagnose after" with guarded conditional updates, and set `connection_limit=1`. The test now passes reliably.

**4. Seat selection and stadium seating (Claude Code).** I asked for BookMyShow-style seat selection: users see the stage, screen or pitch, pick their seats, and a seat someone has chosen cannot be booked by anyone else. Later I asked for round stadium seating too. The tests came first, including one that fires two bookings for the same seat at once and expects exactly one to win. A unique database index on `(event, seat)` is what guarantees one holder per seat, and the brief's count-only booking still works by assigning seats automatically.

**5. Design review of the dashboard.** I brought an outside design critique of my admin dashboard into the build. I applied most of it: a role-aware header for admins (actions and live box-office numbers, backed by a new admin-only stats endpoint), a cleaner headline line break, a hero photo that matches the featured event, darker secondary text and less empty space above the event list. I tried its suggestion of a flat theme button and went back to my original day/night switch because I preferred it. When the role-aware version came out too plain, I asked for the photo-led design back with floating images, and kept both roles on one shared layout.

**6. Refactoring, frontend and documentation (Claude Code).** Moving search filtering from in-memory into the database query was done as its own commit, with the existing tests proving behaviour did not change. Claude Code also generated the React components, the Tailwind design system and the component tests, test-first for the logic that matters (when Book and Cancel are allowed, seat selection, the dashboard numbers), and drafted this README and the test report from real test output.

**7. A second opinion from another AI (ChatGPT).** Once the app worked, I had ChatGPT review the code independently. I brought its findings back to Claude Code and checked each one against the actual code instead of applying them blindly. Most were real and were fixed test-first: strict JWT claims, a numeric `JWT_EXPIRES_IN` being read as milliseconds, timing-based account discovery, bcrypt's 72-byte limit, a concurrent-registration 500, rate limiting, and a booking-total overflow. Some I declined with reasons, such as renaming the brief's endpoints, switching the ownership check to 404, and adding pagination. Both decisions are recorded in the design notes above.

### What I did myself
- **Product decisions.** Custom event categories, removing a 10-ticket limit the brief never asked for, seat selection on a map, a round stadium layout for sports, and a separate dashboard for admins.
- **Questioning the output.** I noticed admins could book tickets and asked whether that was intended; I kept it only after checking the brief allows it. I asked for every business rule to be verified against the code, which surfaced a real bug: two admins saving the same event code at the same moment got a 500 instead of a clear "code taken" error.
- **Design direction.** I rejected the first UI when it looked misaligned and flat, gave reference designs until it matched what I wanted, and turned down changes I did not like, such as the flat theme button.

### How I checked the AI's output
- Every change, from either AI, had to make a failing test pass first, and both suites are run before each commit. Results and coverage are in [docs/test-report.md](docs/test-report.md).
- The UI was checked in a real browser, in light and dark themes and on mobile, before each change was committed, and I sent back anything that looked wrong.
- Review findings were checked against the real code, not applied blindly; the ones I declined are documented with reasons.

### Responsible use
Every AI-assisted commit carries a co-author trailer, for example:

```
feat(api): GET /api/bookings/stats for admins: bookings and revenue today, total revenue, seats sold (green)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

Event and login photos are from Unsplash under the Unsplash licence, credited in [`frontend/public/images/CREDITS.md`](frontend/public/images/CREDITS.md).

### Reflection
I used AI as a fast pair programmer, but I kept the decisions to myself. Claude Code wrote most of the code and tests; my job was to steer it and question it. When the first UI looked misaligned and the colours felt flat, I rejected it and gave reference designs until it matched what I had in mind. When I noticed admins could book tickets, I asked whether that was intended, checked it against the brief and kept it only because the brief allows it. I asked for every business rule to be verified against the code, which surfaced a real bug: two admins saving the same event code at the same moment got a 500 instead of a clear "code taken" error. I also made product calls the AI would not have made on its own, such as allowing custom event categories and removing a 10-ticket limit that the brief never asked for.

The most useful habit was not trusting a single AI. Once the app worked, I asked ChatGPT to review the code independently and then checked each of its findings against the real code instead of applying them blindly. Most were genuine, such as a numeric token lifetime being read as milliseconds, a timing leak at login and a booking total that could overflow, and they were fixed test-first. Others I turned down with a reason, such as renaming endpoints the brief defines or adding pagination it does not ask for. TDD made this work well: every suggestion, from either AI, had to pass a failing test first, so I could see exactly what changed and why.
