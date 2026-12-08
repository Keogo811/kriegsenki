-- ============================================================
-- Commentaires anonymes : un visiteur ne peut créer qu'un
-- commentaire en attente, sans réponse d'auteur, de 1 à 2000
-- caractères. Appliqué le 2026-12-08.
-- ============================================================

drop policy "Anonymes : créer un commentaire en attente" on public.commentaires;
create policy "Anonymes : créer un commentaire en attente" on public.commentaires
  for insert to anon
  with check (
    statut = 'en_attente'
    and reponse_admin is null
    and char_length(btrim(contenu)) between 1 and 2000
  );
