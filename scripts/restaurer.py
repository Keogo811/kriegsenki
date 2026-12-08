# ============================================================
# RESTAURER — Réinjecte une sauvegarde JSON dans Supabase
# ------------------------------------------------------------
# 1. Demande quel fichier de sauvegarde utiliser
# 2. Vérifie le fichier (tables présentes, liens cohérents)
# 3. Vide les tables actuelles
# 4. Réinsère toutes les données de la sauvegarde, par paquets
#
# Compatible avec les anciennes sauvegardes (boites, arcs, actes
# seulement) : les tables absentes du fichier ne sont pas touchées,
# sauf les commentaires, qui disparaissent forcément avec les actes.
# ============================================================

import os
import json
import urllib.request
import urllib.error
from datetime import datetime, timedelta, timezone
from chemins import DOSSIER_SAUVEGARDES, charger_config

SUPABASE_URL, SUPABASE_SERVICE_KEY = charger_config()

TAILLE_PAQUET = 200

# Ordre d'insertion : les parents d'abord, les enfants ensuite
TABLES_INSERTION = [
    "boites", "arcs", "actes", "commentaires", "notes",
    "fiches", "fiches_arcs", "versions_actes", "stats_ecriture",
]

# Colonne toujours remplie, utilisée pour "tout supprimer"
COLONNE_FILTRE = {
    "fiches_arcs": "fiche_id",
    "stats_ecriture": "jour",
}

# Colonnes calculées par Supabase : on ne peut pas les insérer
COLONNES_CALCULEES = {
    "actes": ["nb_mots"],
    "versions_actes": ["id"],
}


def requete_supabase(url, methode, donnees=None):
    data_bytes = json.dumps(donnees).encode("utf-8") if donnees is not None else None
    req = urllib.request.Request(url, data=data_bytes, method=methode)
    req.add_header("apikey", SUPABASE_SERVICE_KEY)
    req.add_header("Authorization", "Bearer " + SUPABASE_SERVICE_KEY)
    req.add_header("Content-Type", "application/json")
    if methode in ("POST", "DELETE"):
        req.add_header("Prefer", "return=minimal")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, ""
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8")


def vider_table(nom, filtre_supplementaire=""):
    colonne = COLONNE_FILTRE.get(nom, "id")
    url = SUPABASE_URL + "/rest/v1/" + nom + "?" + colonne + "=not.is.null" + filtre_supplementaire
    return requete_supabase(url, "DELETE")


def nettoyer_lignes(nom, lignes):
    a_retirer = COLONNES_CALCULEES.get(nom, [])
    if not a_retirer:
        return lignes
    return [{k: v for k, v in ligne.items() if k not in a_retirer} for ligne in lignes]


def trier_arcs_parents_dabord(arcs):
    # Un arc ne peut être inséré qu'après son arc parent.
    par_id = {a["id"]: a for a in arcs}
    ordonnes, vus = [], set()

    def visiter(arc, chemin):
        if arc["id"] in vus:
            return
        parent = arc.get("parent_id")
        if parent and parent in par_id and parent not in chemin:
            visiter(par_id[parent], chemin | {arc["id"]})
        vus.add(arc["id"])
        ordonnes.append(arc)

    for arc in arcs:
        visiter(arc, set())
    return ordonnes


def inserer_table(nom, lignes):
    lignes = nettoyer_lignes(nom, lignes)
    if nom == "arcs":
        lignes = trier_arcs_parents_dabord(lignes)
    url = SUPABASE_URL + "/rest/v1/" + nom
    for i in range(0, len(lignes), TAILLE_PAQUET):
        paquet = lignes[i:i + TAILLE_PAQUET]
        code, corps = requete_supabase(url, "POST", paquet)
        if not (200 <= code < 300):
            return code, corps
    return 201, ""


def verifier_sauvegarde(donnees):
    """Renvoie une liste de problèmes (vide si tout va bien)."""
    problemes = []
    for nom in ("boites", "arcs", "actes"):
        if nom not in donnees:
            problemes.append(f"La table '{nom}' est absente du fichier.")
    if problemes:
        return problemes

    ids_boites = {b["id"] for b in donnees["boites"]}
    ids_arcs = {a["id"] for a in donnees["arcs"]}
    ids_actes = {a["id"] for a in donnees["actes"]}

    for arc in donnees["arcs"]:
        if arc.get("boite_id") and arc["boite_id"] not in ids_boites:
            problemes.append(f"Arc '{arc['id']}' : boîte '{arc['boite_id']}' introuvable.")
        if arc.get("parent_id") and arc["parent_id"] not in ids_arcs:
            problemes.append(f"Arc '{arc['id']}' : parent '{arc['parent_id']}' introuvable.")
    for acte in donnees["actes"]:
        if acte.get("arc_id") not in ids_arcs:
            problemes.append(f"Acte '{acte['id']}' : arc '{acte.get('arc_id')}' introuvable.")
    for comm in donnees.get("commentaires", []):
        if comm.get("acte_id") and comm["acte_id"] not in ids_actes:
            problemes.append(f"Commentaire '{comm['id']}' : acte introuvable.")
        if comm.get("arc_id") and comm["arc_id"] not in ids_arcs:
            problemes.append(f"Commentaire '{comm['id']}' : arc introuvable.")
    return problemes


def main():
    print("=== Restauration Supabase ===\n")

    if not os.path.isdir(DOSSIER_SAUVEGARDES):
        print(f"Le dossier '{DOSSIER_SAUVEGARDES}' n'existe pas.")
        print("Lance d'abord 'python scripts/sauvegarde.py' pour en créer un.")
        return

    fichiers = sorted([f for f in os.listdir(DOSSIER_SAUVEGARDES) if f.endswith(".json")])
    if not fichiers:
        print(f"Aucun fichier .json dans '{DOSSIER_SAUVEGARDES}'.")
        return

    print("Sauvegardes disponibles :")
    for i, f in enumerate(fichiers, start=1):
        taille_ko = os.path.getsize(os.path.join(DOSSIER_SAUVEGARDES, f)) / 1024
        print(f"  {i}. {f} ({taille_ko:.1f} Ko)")

    choix = input("\nQuel numéro restaurer ? (défaut = dernier) : ").strip()
    if not choix:
        fichier = fichiers[-1]
    else:
        try:
            fichier = fichiers[int(choix) - 1]
        except (ValueError, IndexError):
            print("Choix invalide.")
            return

    chemin = os.path.join(DOSSIER_SAUVEGARDES, fichier)
    print(f"\nFichier choisi : {chemin}")

    with open(chemin, "r", encoding="utf-8") as f:
        donnees = json.load(f)

    # --- Vérification du fichier avant de toucher à quoi que ce soit ---
    problemes = verifier_sauvegarde(donnees)
    if problemes:
        print("\n❌ Le fichier n'est pas cohérent, restauration annulée :")
        for p in problemes[:20]:
            print("  - " + p)
        return

    a_restaurer = [t for t in TABLES_INSERTION if t in donnees]
    absentes = [t for t in TABLES_INSERTION if t not in donnees]

    print()
    for nom in a_restaurer:
        print(f"  {nom} : {len(donnees[nom])} ligne(s) à restaurer")
    if absentes:
        print(f"\n  Tables absentes de ce fichier (ancienne sauvegarde) : {', '.join(absentes)}")
        print("  Elles ne seront pas modifiées.")
        if "commentaires" in absentes:
            print("  ⚠️  Les commentaires actuels seront perdus (ils sont liés aux actes).")

    print("\n⚠️  ATTENTION : cela va EFFACER les données actuelles de Supabase")
    print("et les remplacer par cette sauvegarde.")
    print("Conseil : lance 'python scripts/sauvegarde.py' juste avant, pour pouvoir revenir en arrière.")
    rep = input("Confirmer la restauration ? (tape 'oui' en toutes lettres) : ").strip().lower()
    if rep != "oui":
        print("Annulé.")
        return

    # Marge de 10 minutes au cas où l'horloge de l'ordinateur avance
    debut = (datetime.now(timezone.utc) - timedelta(minutes=10)).isoformat()

    # 1. Vider les tables (les enfants d'abord)
    print("\n--- Suppression des données actuelles ---")
    for table in reversed(a_restaurer):
        print(f"  Suppression de '{table}'…")
        code, corps = vider_table(table)
        if not (200 <= code < 300):
            print(f"  ERREUR ({code}) : {corps[:300]}")
            print("  Rien n'a encore été réinséré. Relance 'python scripts/restaurer.py' après correction.")
            return
        print(f"  OK ({code})")

    # Supprimer des actes crée des entrées "suppression" dans l'historique.
    # Ce ne sont pas de vraies suppressions : on retire ces entrées parasites.
    vider_table("versions_actes", "&raison=eq.suppression&created_at=gte." + debut.replace("+", "%2B"))

    # 2. Insérer les données (les parents d'abord)
    print("\n--- Insertion des données de la sauvegarde ---")
    for table in a_restaurer:
        lignes = donnees.get(table, [])
        if not lignes:
            print(f"  '{table}' : rien à insérer.")
            continue
        print(f"  Insertion dans '{table}' ({len(lignes)} ligne(s))…")
        code, corps = inserer_table(table, lignes)
        if not (200 <= code < 300):
            print(f"  ERREUR ({code}) : {corps[:300]}")
            print("  La restauration s'est arrêtée à cette table.")
            print("  Corrige le problème puis relance 'python scripts/restaurer.py' avec le même fichier.")
            return
        print(f"  OK ({code})")

    print("\n=== Restauration terminée ===")
    print("Toutes les données ont été réinjectées dans Supabase.")


if __name__ == "__main__":
    main()
