# NextSet: Architecture and Development Plan

**Role:** Architect · **Status:** Draft v1 · **Date:** 2026-12-28

See [requirements.md](requirements.md) for the requirement IDs used here.

## 1. Guiding principles

- One owner and one optional view-only partner, so two passphrases, but no user tables or account system.
- One codebase, one deployment.
- Store facts only. Derive missed days, statistics, suggestions and BMI.

## 2. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router), TypeScript | UI and server code together, native to Vercel |
| Styling | Tailwind CSS | Mobile-first, with breakpoints for tablet (`md`, 768 px) and desktop (`lg`, 1024 px) |
| Database | Neon Postgres, free tier, via the Vercel Marketplace | Durable and synced across devices (N2) |
| DB access | `@neondatabase/serverless` with plain SQL | Four small tables don't need an ORM |
| Validation | Zod | Checks everything written to the database |
| Tests | Vitest | For the rules in `lib/` |
| Hosting | Vercel Hobby | Free for personal, non-commercial use (N3) |

Use the current stable versions, and check the free-tier limits when creating the accounts.

### Why not only browser storage?

`localStorage` would be simpler, with no database or login. But clearing browser data or losing the phone would erase the history, and the phone and laptop would not share it. Browsers can also evict site data on their own. The database costs one extra setup step and a passphrase.

## 3. System overview

```
Phone / laptop browser
        │ HTTPS
        ▼
Next.js on Vercel
  ├─ proxy.ts        → redirects to the landing page (/) without a valid session
  ├─ Pages (server)  → read data, render
  └─ Server Actions  → check session, validate, write
        │
        ▼
Neon Postgres
```

`proxy.ts` is what older Next.js versions called middleware.

## 4. Data model

```sql
create table days (
  date       date primary key,
  status     text not null check (status in ('workout', 'rest', 'missed')),
  muscles    text[] not null default '{}',
  cardio     boolean not null default false,
  updated_at timestamptz not null default now()
);

create table measurements (
  date      date primary key,
  height_cm numeric(4,1) not null check (height_cm between 100 and 250),
  weight_kg numeric(4,1) not null check (weight_kg between 25 and 300)
);

create table settings (
  id          int primary key default 1 check (id = 1),
  weekly_goal int not null default 4 check (weekly_goal between 1 and 7),
  target_weight_kg numeric(4,1) check (target_weight_kg between 25 and 300),
  bmi_upper   numeric(3,1) not null default 25
);

-- Added to measurements, to tell whether a request was answered.
alter table measurements add column updated_at timestamptz not null default now();

-- Requests from the partner. Whether one is still waiting is derived (lib/pending.sql.ts).
create table nudges (
  kind       text not null check (kind in ('day', 'weight')),
  date       date not null,
  created_at timestamptz not null default now(),
  primary key (kind, date)
);

create table login_attempts (
  id           bigserial primary key,
  attempted_at timestamptz not null default now()
);
```

- A blank past day has no row. It is derived as missed (R6).
- Tracking start is the earliest `days.date`.
- A `workout` row needs at least one muscle or `cardio = true`; `rest` and `missed` rows have neither. Zod enforces this.

## 5. Project structure

```
app/
  page.tsx                # landing page at /: primary or partner
  login/page.tsx
  (app)/
    summary/page.tsx      # Summary (the dashboard)
    calendar/page.tsx
    insights/page.tsx
    body/page.tsx         # measurements and settings
    actions.ts            # server actions
  api/export/route.ts     # JSON backup
  manifest.ts             # home screen install
components/               # AppNav, DayEditor, CalendarView, InsightsView, BodyForms, ...
lib/
  muscles.ts              # the muscle group list
  dates.ts
  attendance.ts           # missed days, weekly progress
  stats.ts                # frequency, most and least
  suggest.ts              # next workout
  bmi.ts
  db.ts
  token.ts              # session cookie
  session.ts
  data.ts
  validation.ts
db/schema.sql
design-systems/nextset/     # design tokens and rules; the app imports tokens.css
proxy.ts
```

The rule modules (`dates`, `attendance`, `stats`, `suggest`, `bmi`) are pure: data and "today" go in, a result comes out. That makes the rules easy to test.

## 6. Key design decisions

### Dates and time zones

Vercel servers run in UTC, which would put a late-night workout on the wrong day.

- A workout date is a plain `YYYY-MM-DD` string, never a timestamp.
- The browser stores its time zone in a cookie; the server uses it to work out "today".
- Never use `toISOString()` to get a local date.

### Authentication (N1)

- `APP_PASSPHRASE` and `SESSION_SECRET` are Vercel environment variables.
- An optional `PARTNER_PASSPHRASE` signs in as the partner. The role is part of the signed cookie. Every action that changes the owner's data checks for the owner; the partner can only add or remove requests. Removing or changing the passphrase signs the partner out.
- A correct passphrase sets a signed, `HttpOnly`, `Secure`, `SameSite=Lax` cookie lasting 90 days.
- The session is checked in `proxy.ts` **and** again in every server action and API route.
- After 5 failed attempts in 15 minutes, login is blocked for the rest of that window. Only an owner login resets the count, so the partner cannot reset it between guesses. The count lives in the database because serverless memory is not shared.
- Use a long passphrase, since the URL is public.

### Responsive layout (N4)

- One set of pages for all screen sizes; no separate mobile site or device detection.
- Layout changes are done in CSS with Tailwind breakpoints.
- `AppNav` renders the tab bar, rail or sidebar from one list of links.
- `DayEditor` is one form, shown in a bottom sheet, dialog or side panel.
- Each phase builds all three layouts, rather than leaving tablet and desktop to the end.

### Data volume

A year is at most 365 day rows, so pages can load the full history and compute in memory. No caching layer or aggregate tables.

## 7. Development plan

| Phase | Deliverable | Covers | Done when |
|---|---|---|---|
| 0. Setup | Next.js project, Git repo, Neon database, first Vercel deploy | N3 | A placeholder page is live |
| 1. Lock | Passphrase login and session | N1 | Signed-out visitors see only the login page |
| 2. Logging | Schema, Today screen, save/edit/clear | R1–R3 | A workout survives a reload on another device |
| 3. Calendar | Month view, day sheet, missed days, weekly goal | R4–R9 | Month counts match the logged data |
| 4. Insights | Frequency, most/least, suggestion | R11–R13 | Unit tests cover ties, empty history and all-excluded |
| 5. Body | Measurements, BMI, reminder | R14–R18 | Unit tests cover the BMI boundaries and reminder dates |
| 6. Polish | Home screen install, export, dark mode, final responsive pass | N4–N7 | Checked on phone, tablet and desktop |

Each phase ends with a deploy, so the app is usable from phase 2.

## 8. Testing

- **Unit:** all of `lib/`, especially month ends, leap years, BMI 18.5 and 25, and a one-month reminder from 31 January.
- **Responsive:** after each phase, check widths 360, 768, 1024 and 1440 px in browser dev tools, including landscape.
- **Manual:** on a real phone after each phase, and on a tablet and desktop before release.

## 9. Deployment

1. Push to the GitHub repo (`ashweeen/nextset-fitness-tracker`). Secrets stay in environment variables, never in Git.
2. Import it into Vercel.
3. Add Neon from the Vercel Marketplace, which sets `DATABASE_URL`.
4. Set `APP_PASSPHRASE` and `SESSION_SECRET`.
5. Deploy. The app creates any missing tables on first use.

Without `DATABASE_URL`, local development uses an embedded Postgres (PGlite) in `.data/`, so test data stays out of the real history. Keep `.env.local` out of Git.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Free database sleeps when idle, so the first load is slow | Show a loading skeleton |
| Poor signal at the gym | Show a clear "not saved" message with retry; past days can be filled in later |
| Free-tier terms change or data is lost | JSON export (N7); the schema is plain Postgres and portable |
