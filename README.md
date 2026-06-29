# node-marketing

Standalone marketing landing for **node.** — agent-readiness scan + email capture.

## Supabase (progetto `wlphveekodorxmobceep`)

### 1. Applica migration

**SQL Editor** (Dashboard → SQL): incolla ed esegui `supabase/migrations/001_leads.sql`

Oppure con CLI (dopo `supabase login`):

```bash
npx supabase link --project-ref wlphveekodorxmobceep
npx supabase db push
```

### 2. Environment variables

| Variable | Dove | Note |
|----------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel Production | `https://wlphveekodorxmobceep.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel Production | publishable key (`sb_publishable_…`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel Production | **secret** service_role (`sb_secret_…` o JWT) — obbligatorio per `/api/leads` |

Local dev: copy `.env.production.example` → `.env.local` and fill keys.

Production reference (gitignored): `.env.production.local`

### 3. Vercel

In **Project → Settings → Environment Variables → Production**, add all three Supabase vars.

The API route `/api/leads` uses **service_role** only (server-side). RLS blocks direct client access.

## Run locally

```bash
npm install
cp .env.production.example .env.local
# fill SUPABASE_SERVICE_ROLE_KEY from Supabase Dashboard
npm run dev
```

http://localhost:3010
