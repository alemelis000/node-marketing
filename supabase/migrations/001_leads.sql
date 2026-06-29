-- 001_leads.sql — lead capture da landing marketing (repo node-marketing)
-- Applicare su progetto Supabase: wlphveekodorxmobceep

create table if not exists public.marketing_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null check (position('@' in email) > 1),
  domain text not null check (char_length(domain) >= 3),
  scan_json jsonb not null default '{}'::jsonb,
  notify_me boolean not null default true,
  created_at timestamptz not null default now()
);

-- Evita duplicati stessa email+dominio (case-insensitive)
create unique index if not exists marketing_leads_email_domain_idx
  on public.marketing_leads (lower(email), lower(domain));

create index if not exists marketing_leads_created_at_idx
  on public.marketing_leads (created_at desc);

alter table public.marketing_leads enable row level security;

-- Nessuna policy per anon/authenticated: solo service_role (API server) scrive.
-- Il client non accede mai direttamente a questa tabella.

comment on table public.marketing_leads is 'Lead da landing node-marketing (scan + email)';
