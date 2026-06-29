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

**Non mettere secret in `.env.production.example`** — è il template su GitHub (valori vuoti).

| File | Uso |
|------|-----|
| `.env.local` | `npm run dev` in locale |
| `.env.production.local` | riferimento gitignored per Vercel |
| Vercel → Environment Variables | produzione online |

### 3. Vercel

Repo: [alemelis000/node-marketing](https://github.com/alemelis000/node-marketing) — push su `main` → deploy automatico.

1. **Project → Settings → Environment Variables → Production** — tutte e 3 le variabili Supabase (vedi tabella sopra).
2. Dopo ogni modifica alle env: **Deployments → ⋯ → Redeploy**.
3. Verifica post-deploy:
   - Landing carica logo + form scan
   - `POST /api/scan` con `{ "url": "stripe.com" }` → `{ "ok": true, "score": … }`
   - Invio email → riga in Supabase **Table Editor → `marketing_leads`**

The API route `/api/leads` uses **service_role** only (server-side). RLS blocks direct client access.

## Scan (cosa controlla)

Read-only su homepage + path agentici pubblici: `/llms.txt`, `/.well-known/ucp|acp|node`, `/openapi.json`, `/robots.txt`, `/sitemap.xml`, anche su `agents.{dominio}`.

## Run locally

```bash
npm install
cp .env.production.example .env.local
# fill SUPABASE_SERVICE_ROLE_KEY from Supabase Dashboard
npm run dev
```

http://localhost:3010
