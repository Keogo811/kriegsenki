-- ============================================================
-- Outils d'écriture privés : compteur de mots, historique des
-- versions, statistiques, carnet de notes, bible de l'univers.
-- Tout est réservé à l'admin connecté (rôle authenticated).
-- Appliqué le 2026-12-08 (migration "outils_ecriture").
-- ============================================================

-- 0. Sécurité : la fonction d'auto-RLS ne doit pas être appelable via l'API
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- 1. Compteur de mots (même règle que côté navigateur)
create or replace function public.compter_mots(html text)
returns integer
language sql immutable
set search_path = ''
as $$
  select case when t = '' then 0
              else coalesce(array_length(regexp_split_to_array(t, '\s+'), 1), 0) end
  from (
    select btrim(regexp_replace(
             regexp_replace(
               regexp_replace(coalesce(html, ''), '<[^>]*>', ' ', 'g'),
             '&[a-zA-Z0-9#]+;', ' ', 'g'),
           '\s+', ' ', 'g')) as t
  ) s;
$$;

alter table public.actes
  add column nb_mots integer generated always as (public.compter_mots(contenu)) stored;

-- 2. Historique des versions
create table public.versions_actes (
  id          bigint generated always as identity primary key,
  acte_id     text not null,           -- pas de clé étrangère : l'historique survit à la suppression
  arc_id      text,
  arc_titre   text,
  numero      integer,
  titre       text,
  statut      text,
  contenu     text,
  nb_mots     integer,
  raison      text not null default 'modification' check (raison in ('modification', 'suppression')),
  created_at  timestamptz not null default now()
);
create index versions_actes_acte_idx on public.versions_actes (acte_id, created_at desc);
create index versions_actes_raison_idx on public.versions_actes (raison, created_at desc);

-- 3. Statistiques d'écriture (mots nets par jour, heure de Paris)
create table public.stats_ecriture (
  jour   date primary key,
  mots   integer not null default 0
);

-- 4. Déclencheur sur les actes : updated_at, version, statistiques
create or replace function public.actes_avant_modif()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  derniere timestamptz;
  delta integer;
  titre_arc text;
begin
  if tg_op = 'DELETE' then
    select a.titre into titre_arc from public.arcs a where a.id = old.arc_id;
    insert into public.versions_actes (acte_id, arc_id, arc_titre, numero, titre, statut, contenu, nb_mots, raison)
    values (old.id, old.arc_id, titre_arc, old.numero, old.titre, old.statut, old.contenu,
            public.compter_mots(old.contenu), 'suppression');
    return old;
  end if;

  -- UPDATE
  if new.contenu is distinct from old.contenu
     or new.titre is distinct from old.titre
     or new.statut is distinct from old.statut then
    new.updated_at := now();
  else
    -- simple réordonnancement : on ne touche pas à la date de modification
    new.updated_at := old.updated_at;
    return new;
  end if;

  if new.contenu is distinct from old.contenu or new.titre is distinct from old.titre then
    -- une version au plus toutes les 10 minutes par acte
    select max(v.created_at) into derniere
      from public.versions_actes v
     where v.acte_id = old.id and v.raison = 'modification';
    if derniere is null or derniere < now() - interval '10 minutes' then
      select a.titre into titre_arc from public.arcs a where a.id = old.arc_id;
      insert into public.versions_actes (acte_id, arc_id, arc_titre, numero, titre, statut, contenu, nb_mots)
      values (old.id, old.arc_id, titre_arc, old.numero, old.titre, old.statut, old.contenu,
              public.compter_mots(old.contenu));
    end if;
  end if;

  if new.contenu is distinct from old.contenu then
    delta := public.compter_mots(new.contenu) - public.compter_mots(old.contenu);
    if delta <> 0 then
      insert into public.stats_ecriture (jour, mots)
      values ((now() at time zone 'Europe/Paris')::date, delta)
      on conflict (jour) do update set mots = public.stats_ecriture.mots + excluded.mots;
    end if;
  end if;

  return new;
end;
$$;

create trigger actes_avant_modif
  before update or delete on public.actes
  for each row execute function public.actes_avant_modif();

-- updated_at automatique pour les autres tables
create or replace function public.maj_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger arcs_maj_updated_at
  before update on public.arcs
  for each row
  when (old.titre is distinct from new.titre or old.description is distinct from new.description
        or old.synopsis is distinct from new.synopsis or old.statut is distinct from new.statut)
  execute function public.maj_updated_at();

-- 5. Carnet : notes libres ou attachées à un arc / un acte
create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  arc_id      text references public.arcs(id) on delete set null,
  acte_id     text references public.actes(id) on delete set null,
  contenu     text not null check (char_length(btrim(contenu)) > 0),
  faite       boolean not null default false,
  epinglee    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index notes_arc_idx on public.notes (arc_id);
create index notes_acte_idx on public.notes (acte_id);
create trigger notes_maj_updated_at before update on public.notes
  for each row execute function public.maj_updated_at();

-- 6. Bible de l'univers
create table public.fiches (
  id          uuid primary key default gen_random_uuid(),
  type        text not null default 'personnage'
              check (type in ('personnage', 'lieu', 'groupe', 'objet', 'terme', 'autre')),
  nom         text not null check (char_length(btrim(nom)) > 0),
  alias       text[] not null default '{}',
  resume      text not null default '',
  contenu     text not null default '',
  tags        text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger fiches_maj_updated_at before update on public.fiches
  for each row execute function public.maj_updated_at();

create table public.fiches_arcs (
  fiche_id  uuid not null references public.fiches(id) on delete cascade,
  arc_id    text not null references public.arcs(id) on delete cascade,
  primary key (fiche_id, arc_id)
);
create index fiches_arcs_arc_idx on public.fiches_arcs (arc_id);

-- 7. Sécurité : tout est privé (admin connecté uniquement)
alter table public.versions_actes enable row level security;
alter table public.stats_ecriture enable row level security;
alter table public.notes          enable row level security;
alter table public.fiches         enable row level security;
alter table public.fiches_arcs    enable row level security;

revoke all on public.versions_actes, public.stats_ecriture, public.notes,
              public.fiches, public.fiches_arcs from anon;

create policy "Admin : tout sur versions_actes" on public.versions_actes
  for all to authenticated using (true) with check (true);
create policy "Admin : tout sur stats_ecriture" on public.stats_ecriture
  for all to authenticated using (true) with check (true);
create policy "Admin : tout sur notes" on public.notes
  for all to authenticated using (true) with check (true);
create policy "Admin : tout sur fiches" on public.fiches
  for all to authenticated using (true) with check (true);
create policy "Admin : tout sur fiches_arcs" on public.fiches_arcs
  for all to authenticated using (true) with check (true);

revoke execute on function public.actes_avant_modif() from public, anon, authenticated;
revoke execute on function public.maj_updated_at() from public, anon, authenticated;
