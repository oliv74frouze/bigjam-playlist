-- Playlist BiG Jam : à coller UNE fois dans Supabase > SQL Editor > New query, puis "Run".
-- Les tables sont préfixées "bigjam_" : elles peuvent vivre dans un projet Supabase existant sans gêner ses autres tables.

create table if not exists public.bigjam_soirees (
  id          text primary key,
  name        text not null,
  day         text default '',            -- date affichée, ex. 19/12
  ord         integer default 0,          -- ordre des onglets
  instruments jsonb default '[]'::jsonb,
  link        text default '',            -- lien playlist Spotify
  pool        boolean default false       -- réservoir d'idées (sans date)
);

create table if not exists public.bigjam_songs (
  id          text primary key,
  soiree      text not null references public.bigjam_soirees(id) on delete cascade,
  title       text not null,
  tone        text default '',            -- tonalité
  proposed_by text default '',
  created     bigint default 0
);
create index if not exists bigjam_songs_soiree_idx on public.bigjam_songs(soiree);

create table if not exists public.bigjam_signups (
  song        text not null references public.bigjam_songs(id) on delete cascade,
  instrument  text not null,
  name        text not null,
  primary key (song, instrument, name)
);

create table if not exists public.bigjam_people (
  name        text primary key
);

-- Accès : toute personne qui a le lien de la page peut lire et modifier (comme l'Excel partagé).
alter table public.bigjam_soirees enable row level security;
alter table public.bigjam_songs   enable row level security;
alter table public.bigjam_signups enable row level security;
alter table public.bigjam_people  enable row level security;

do $$
declare t text;
begin
  foreach t in array array['bigjam_soirees','bigjam_songs','bigjam_signups','bigjam_people'] loop
    execute format('drop policy if exists "bigjam_groupe" on public.%I', t);
    execute format('create policy "bigjam_groupe" on public.%I for all to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;

grant select, insert, update, delete on public.bigjam_soirees, public.bigjam_songs, public.bigjam_signups, public.bigjam_people to anon, authenticated;

-- Temps réel : les changements des autres apparaissent sans recharger la page.
alter table public.bigjam_soirees replica identity full;
alter table public.bigjam_songs   replica identity full;
alter table public.bigjam_signups replica identity full;
alter table public.bigjam_people  replica identity full;
do $$
declare t text;
begin
  foreach t in array array['bigjam_soirees','bigjam_songs','bigjam_signups','bigjam_people'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
