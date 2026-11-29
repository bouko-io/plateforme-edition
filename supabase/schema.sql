-- Média Sahel — schéma Supabase (POUR PLUS TARD, pas branché par défaut).
-- À coller dans Supabase > SQL Editor, après l'avoir relu. Ne rien exécuter sans l'avoir lu.
--
-- Principe : chaque contenu appartient à une équipe. Un utilisateur connecté ne voit et ne modifie
-- que les contenus des équipes dont il est membre. La sécurité est faite PAR LA BASE (RLS),
-- pas par le navigateur : même avec la clé publique (anon), on ne peut pas lire l'équipe d'à côté.

-- 1. Équipes et membres --------------------------------------------------------------------
create table if not exists public.equipes (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  cree_le timestamptz not null default now()
);

create table if not exists public.membres (
  equipe_id uuid not null references public.equipes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'redacteur' check (role in ('redacteur', 'editeur', 'admin')),
  primary key (equipe_id, user_id)
);

-- Fonction utilitaire : « l'utilisateur connecté est-il membre de cette équipe ? »
-- security definer = elle lit la table membres sans repasser par ses propres règles (évite une boucle).
create or replace function public.est_membre(e uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.membres m
    where m.equipe_id = e and m.user_id = (select auth.uid())
  );
$$;

-- 2. Contenus ------------------------------------------------------------------------------
create table if not exists public.contenus (
  id uuid primary key default gen_random_uuid(),
  equipe_id uuid not null references public.equipes(id) on delete cascade,
  titre text not null default 'Sans titre',
  corps text not null default '',
  auteur text,
  canal text,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'relire', 'valide', 'publie')),
  echeance date,
  cree_par uuid references auth.users(id) default auth.uid(),
  modifie_le timestamptz not null default now()
);
create index if not exists contenus_equipe_statut on public.contenus (equipe_id, statut);

-- 3. Versions (chaque enregistrement = une version, on ne les modifie jamais) ---------------
create table if not exists public.versions (
  id uuid primary key default gen_random_uuid(),
  contenu_id uuid not null references public.contenus(id) on delete cascade,
  equipe_id uuid not null references public.equipes(id) on delete cascade,
  titre text not null,
  corps text not null,
  note text,
  auteur uuid references auth.users(id) default auth.uid(),
  cree_le timestamptz not null default now()
);
create index if not exists versions_contenu on public.versions (contenu_id, cree_le desc);

-- 4. Commentaires --------------------------------------------------------------------------
create table if not exists public.commentaires (
  id uuid primary key default gen_random_uuid(),
  contenu_id uuid not null references public.contenus(id) on delete cascade,
  equipe_id uuid not null references public.equipes(id) on delete cascade,
  auteur uuid not null references auth.users(id) default auth.uid(),
  texte text not null check (char_length(texte) between 1 and 2000),
  cree_le timestamptz not null default now()
);

-- 5. Sécurité : RLS activée sur TOUTES les tables -----------------------------------------
alter table public.equipes      enable row level security;
alter table public.membres      enable row level security;
alter table public.contenus     enable row level security;
alter table public.versions     enable row level security;
alter table public.commentaires enable row level security;

-- Équipes : je vois les équipes dont je suis membre.
create policy "equipes : lecture par les membres" on public.equipes
  for select to authenticated using (public.est_membre(id));

-- Membres : je vois les membres de mes équipes. L'ajout de membres se fait par un admin
-- depuis le tableau de bord Supabase (aucune règle d'écriture ici = écriture refusée).
create policy "membres : lecture dans mes equipes" on public.membres
  for select to authenticated using (public.est_membre(equipe_id));

-- Contenus : les membres de l'équipe lisent, créent et modifient. Seul un admin supprime.
create policy "contenus : lecture" on public.contenus
  for select to authenticated using (public.est_membre(equipe_id));
create policy "contenus : creation" on public.contenus
  for insert to authenticated with check (public.est_membre(equipe_id));
create policy "contenus : modification" on public.contenus
  for update to authenticated using (public.est_membre(equipe_id)) with check (public.est_membre(equipe_id));
create policy "contenus : suppression par un admin" on public.contenus
  for delete to authenticated using (
    exists (select 1 from public.membres m
            where m.equipe_id = contenus.equipe_id and m.user_id = (select auth.uid()) and m.role = 'admin')
  );

-- Versions : lecture et ajout par les membres. Pas de modification ni de suppression (historique fiable).
create policy "versions : lecture" on public.versions
  for select to authenticated using (public.est_membre(equipe_id));
create policy "versions : ajout" on public.versions
  for insert to authenticated with check (public.est_membre(equipe_id) and auteur = (select auth.uid()));

-- Commentaires : lecture et ajout par les membres ; chacun ne supprime que les siens.
create policy "commentaires : lecture" on public.commentaires
  for select to authenticated using (public.est_membre(equipe_id));
create policy "commentaires : ajout" on public.commentaires
  for insert to authenticated with check (public.est_membre(equipe_id) and auteur = (select auth.uid()));
create policy "commentaires : suppression des siens" on public.commentaires
  for delete to authenticated using (auteur = (select auth.uid()));

-- Aucune règle pour le rôle anon : un visiteur non connecté ne voit rien.
