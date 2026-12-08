# ============================================================
# CHEMINS — Où se trouvent les dossiers et la configuration
# ------------------------------------------------------------
# Les scripts fonctionnent quel que soit le dossier d'où on les
# lance (racine du projet ou scripts/).
# - imports/ et sauvegardes/ restent à la racine du projet
# - migrer_config.py (clé secrète, jamais sur Git) peut être à la
#   racine du projet ou dans scripts/
# ============================================================

import os
import sys

DOSSIER_SCRIPTS = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(DOSSIER_SCRIPTS)

DOSSIER_IMPORTS = os.path.join(RACINE, "imports")
DOSSIER_SAUVEGARDES = os.path.join(RACINE, "sauvegardes")

for dossier in (DOSSIER_SCRIPTS, RACINE):
    if dossier not in sys.path:
        sys.path.insert(0, dossier)


def charger_config():
    """Renvoie (SUPABASE_URL, SUPABASE_SERVICE_KEY) depuis migrer_config.py."""
    try:
        import migrer_config
    except ImportError:
        print("Fichier 'migrer_config.py' introuvable.")
        print("Place-le à la racine du projet (ou dans scripts/), avec :")
        print('  SUPABASE_URL = "https://….supabase.co"')
        print('  SUPABASE_SERVICE_KEY = "sb_secret_…"')
        sys.exit(1)
    return migrer_config.SUPABASE_URL, migrer_config.SUPABASE_SERVICE_KEY
