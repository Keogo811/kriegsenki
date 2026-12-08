# ============================================================
# SAUVEGARDE — Exporte toute la base Supabase dans un fichier JSON
# ------------------------------------------------------------
# Lit toutes les tables du projet et écrit un fichier daté dans
# le dossier "sauvegardes/".
# Les tables sont lues par pages de 1000 lignes : Supabase ne
# renvoie jamais plus de 1000 lignes d'un coup.
# À lancer une fois par semaine, ou avant toute modification importante.
# ============================================================

import os
import json
import urllib.request
import urllib.error
from datetime import datetime
from chemins import DOSSIER_SAUVEGARDES, charger_config

SUPABASE_URL, SUPABASE_SERVICE_KEY = charger_config()

TAILLE_PAGE = 1000

# (nom de la table, colonne qui sert à trier de façon stable)
TABLES = [
    ("boites", "id"),
    ("arcs", "id"),
    ("actes", "id"),
    ("commentaires", "id"),
    ("notes", "id"),
    ("fiches", "id"),
    ("fiches_arcs", "fiche_id,arc_id"),
    ("versions_actes", "id"),
    ("stats_ecriture", "jour"),
]


def lire_page(nom_table, tri, debut):
    url = (SUPABASE_URL + "/rest/v1/" + nom_table + "?select=*"
           + "&order=" + tri + "&limit=" + str(TAILLE_PAGE) + "&offset=" + str(debut))
    req = urllib.request.Request(url, method="GET")
    req.add_header("apikey", SUPABASE_SERVICE_KEY)
    req.add_header("Authorization", "Bearer " + SUPABASE_SERVICE_KEY)
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8"))


def lire_table(nom_table, tri):
    lignes = []
    debut = 0
    try:
        while True:
            page = lire_page(nom_table, tri, debut)
            lignes.extend(page)
            if len(page) < TAILLE_PAGE:
                return lignes
            debut += TAILLE_PAGE
    except urllib.error.HTTPError as e:
        print(f"  ERREUR sur la table '{nom_table}' : {e.code}")
        print(f"  {e.read().decode('utf-8')[:200]}")
        return None


def main():
    print("=== Sauvegarde Supabase ===\n")

    os.makedirs(DOSSIER_SAUVEGARDES, exist_ok=True)

    donnees = {}
    total_lignes = 0

    for table, tri in TABLES:
        print(f"Lecture de '{table}'…")
        lignes = lire_table(table, tri)
        if lignes is None:
            print("  Abandon : aucun fichier n'a été écrit.")
            return
        donnees[table] = lignes
        total_lignes += len(lignes)
        print(f"  {len(lignes)} ligne(s)")

    maintenant = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    nom_fichier = f"sauvegarde_{maintenant}.json"
    chemin = os.path.join(DOSSIER_SAUVEGARDES, nom_fichier)

    with open(chemin, "w", encoding="utf-8") as f:
        json.dump(donnees, f, ensure_ascii=False, indent=2)

    taille_ko = os.path.getsize(chemin) / 1024
    detail = ", ".join(t + " : " + str(len(donnees[t])) for t, _ in TABLES)
    print("\n=== Terminé ===")
    print(f"  Fichier  : {chemin}")
    print(f"  Lignes   : {total_lignes} au total ({detail})")
    print(f"  Taille   : {taille_ko:.1f} Ko")


if __name__ == "__main__":
    main()
