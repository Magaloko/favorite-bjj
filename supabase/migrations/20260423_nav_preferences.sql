create table public.nav_preferences (
  id           uuid        primary key default gen_random_uuid(),
  profile_id   uuid        not null references public.profiles(id) on delete cascade,
  nav_type     text        not null check (nav_type in ('member', 'admin')),
  items        jsonb       not null default '[]'::jsonb,
  updated_at   timestamptz not null default now(),
  unique (profile_id, nav_type)
);

alter table public.nav_preferences enable row level security;

create policy "own nav prefs"
  on public.nav_preferences
  for all
  using  (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create or replace function public.touch_nav_preferences_updated_at()
  returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger nav_preferences_updated_at
  before update on public.nav_preferences
  for each row execute function public.touch_nav_preferences_updated_at();
