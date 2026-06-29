-- marketing leads (repo node-marketing, indipendente da node. prodotto)
create table if not exists public.marketing_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  domain text not null,
  scan_json jsonb not null default '{}'::jsonb,
  notify_me boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists marketing_leads_email_domain_idx
  on public.marketing_leads (lower(email), lower(domain));

alter table public.marketing_leads enable row level security;
