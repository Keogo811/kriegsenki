# Historique SQL du projet

Ces fichiers gardent une trace des changements faits sur la base Supabase
(tables, règles RLS, déclencheurs). Ils sont **déjà appliqués** : ne les
relance pas sur le projet en ligne.

Ils servent à comprendre la base, ou à la recréer sur un nouveau projet
Supabase (dans l'ordre des numéros, après les tables d'origine).

| Fichier | Contenu |
|---|---|
| `01_commentaires_anon_durci.sql` | Un visiteur ne peut créer qu'un commentaire en attente, sans réponse d'auteur, 1 à 2000 caractères |
| `02_outils_ecriture.sql` | Compteur de mots, historique des versions, statistiques, carnet de notes, bible de l'univers |
