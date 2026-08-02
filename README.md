# Staff Attendance Dashboard

Live daily attendance dashboard pulling from QuickHR. Shows who's clocked in,
flags late arrivals and no-shows, no login required.

## Status right now

This currently runs on **sample data** because the real QuickHR API
endpoints haven't been confirmed yet (QuickHR doesn't publish public API
docs). The dashboard is fully built and will deploy correctly as-is — it'll
just show fake employees until you finish the step below.

## One thing left to do: connect real QuickHR data

1. Log into your QuickHR admin portal and find the API/Integrations section
   (usually under Settings) to get your real API base URL and confirm the
   auth header format.
2. Ask QuickHR support for the endpoint(s) that return your employee roster
   and today's clock-in/clock-out records.
3. Open `lib/quickhr.ts` and update:
   - `ROSTER_PATH` / `ATTENDANCE_PATH` with the real endpoint paths
   - the `Authorization` header if QuickHR uses a different auth scheme
   - `mapRosterResponse()` / `mapAttendanceResponse()` to match QuickHR's
     actual field names
4. In Vercel, add the environment variables listed in `.env.example`
   (Project Settings -> Environment Variables), then redeploy.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in your QuickHR values
npm run dev
```

Open http://localhost:3000.

## Deploying

Push this repo to GitHub, then import it into Vercel (vercel.com -> New
Project -> pick this repo). Vercel auto-detects Next.js and deploys on every
push to `main`. Add the environment variables from `.env.example` in
Vercel's project settings before your first deploy so it can reach QuickHR
instead of falling back to sample data.

## How the "late" / "absent" logic works

Configurable via environment variables:

- `WORKDAY_START_TIME` — default scheduled start time if QuickHR doesn't
  give a per-employee schedule.
- `LATE_GRACE_MINUTES` — minutes after start time before someone is "late".
- `ABSENT_CUTOFF_TIME` — if someone still hasn't clocked in by this time,
  they're flagged "absent". Set this to match when you usually check the
  dashboard (e.g. `11:00`).
