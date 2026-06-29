# node-marketing

Standalone marketing landing for **node.** — agent-readiness scan + email capture.

Not part of the main `node` product repository.

## Run locally

```bash
npm install
cp .env.example .env.local
# optional: Supabase + Resend for lead storage & notifications
npm run dev
```

Open http://localhost:3010

## Database

Apply `supabase/migrations/001_leads.sql` to your Supabase project (can be a separate project from production node.).

## What it does

1. User enters a domain
2. `/api/scan` analyzes Schema.org, llms.txt, UCP, ACP, commerce/booking signals
3. Shows gaps vs what node. provides
4. User leaves email → `marketing_leads` table + optional Resend notification
