-- Migration: nav_pages
-- Allows the developer panel to enable/disable public nav pages at runtime.

create table if not exists public.nav_pages (
  key         text primary key,
  label       text not null,
  description text,
  enabled     boolean not null default true,
  sort_order  int     not null default 0
);

-- Seed default pages (matching the NavBar routes)
insert into public.nav_pages (key, label, description, sort_order, enabled) values
  ('trainingsplan', 'Trainingsplan', 'Wochenübersicht der Trainingszeiten',     10, true),
  ('team',          'Team',          'Trainer und Coaches',                      20, true),
  ('programme',     'Programme',     'Kurse und Trainingsprogramme',             30, true),
  ('preise',        'Preise',        'Mitgliedschaftspreise und Pakete',         40, true),
  ('blog',          'Blog',          'News und Artikel – deaktivieren wenn leer',50, false),
  ('kontakt',       'Kontakt',       'Kontaktformular und Adresse',              60, true)
on conflict (key) do nothing;

-- RLS: only service-role & owner can modify; anyone can read
alter table public.nav_pages enable row level security;

create policy "Public read nav_pages"
  on public.nav_pages for select
  using (true);

create policy "Service role manages nav_pages"
  on public.nav_pages for all
  using (auth.role() = 'service_role');
