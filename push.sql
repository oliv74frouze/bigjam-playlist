-- Big Jam : notifications (à lancer une fois, après supabase.sql)
-- Ces tables ne sont lisibles que par la fonction "bigjam-push" (aucun accès avec la clé publique).
create table if not exists public.bigjam_push (
  endpoint text primary key,
  sub      jsonb not null,
  name     text default '',
  created  timestamptz default now()
);
create table if not exists public.bigjam_secret (
  id  text primary key,
  val jsonb not null
);
create table if not exists public.bigjam_notified (
  song text primary key references public.bigjam_songs(id) on delete cascade,
  at   timestamptz default now()
);
alter table public.bigjam_push     enable row level security;
alter table public.bigjam_secret   enable row level security;
alter table public.bigjam_notified enable row level security;
revoke all on public.bigjam_push, public.bigjam_secret, public.bigjam_notified from anon, authenticated;
grant all on public.bigjam_push, public.bigjam_secret, public.bigjam_notified to service_role;
grant select on public.bigjam_songs, public.bigjam_soirees to service_role;
