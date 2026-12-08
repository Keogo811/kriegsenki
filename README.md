# Krieg Senki

> Plateforme personnelle d'écriture et de lecture pour un univers romanesque.

**Krieg Senki** est un site web conçu pour héberger, organiser et partager une vaste franchise personnelle : des centaines d'arcs narratifs, reliés entre eux par une chronologie, des lieux, des personnages et des thèmes.

Le site est entièrement gratuit, sans framework, sans build, et repose sur des outils open source.

**Site en ligne :** [kriegsenki.keogo.workers.dev](https://kriegsenki.keogo.workers.dev)

---

## ✦ Fonctionnalités

### Côté public

- **Accueil** — liste des arcs publiés avec leur description courte
- **Page d'arc** — synopsis long, liste des actes, navigation
- **Page d'acte** — texte complet, boutons acte précédent / suivant
- **Vue Univers** — arbre généalogique des arcs avec pan, zoom et pinch
- **Filtres** par tag et thème, déroulables et cumulables
- **Liens entre arcs** — au survol, voir tous les arcs qui partagent un tag
- **Confort de lecture** — mode sombre, typographie soignée, responsive téléphone

### Côté admin

- **Connexion sécurisée** via Supabase Auth
- **Tableau de bord** — liste complète des arcs et actes, repliable
- **Édition d'actes** avec éditeur visuel Quill (gras, italique, titres, listes, citations, liens)
- **Création** d'arcs et d'actes depuis le navigateur, sur PC et téléphone
- **Réordonnancement** par boutons ↑ ↓
- **Rangement** dans des boîtes nommées
- **Trois statuts** : publié, rédaction, brouillon — les brouillons sont invisibles en public
- **Import** de fichiers `.txt` par script Python (découpage automatique des actes)
- **Sauvegarde et restauration** de toute la base en JSON (scripts Python)
- **Modération** des commentaires des lecteurs

### Outils d'écriture (privés)

- **Reprendre l'écriture** — le dernier acte modifié en un clic, depuis le tableau de bord
- **Sauvegarde automatique sur l'appareil** — si le réseau coupe ou l'onglet se ferme, le texte est proposé au retour
- **Historique des versions** — une copie de l'acte est gardée avant chaque enregistrement ; restauration en un clic
- **Corbeille** — les actes supprimés (même avec leur arc) restent récupérables
- **Compteur de mots** — par acte, par arc, au total, et mots écrits par jour sur 30 jours
- **Mode concentration** — plein écran, seulement le texte (Échap pour sortir)
- **Carnet** — idées rapides, notes d'auteur sur un arc ou un acte, à cocher une fois traitées
- **Bible de l'univers** — fiches personnages, lieux, groupes, objets, termes ; liées aux arcs ; consultables depuis l'éditeur ; liste des actes qui les mentionnent
- **Recherche** dans tout le texte, brouillons compris
- **Export** d'un arc en EPUB (liseuse), PDF (impression) ou `.txt` (ré-importable)

---

## ✦ Captures d'écran

### Accueil

![Accueil](docs/captures/01-accueil.png)

### Page d'arc

![Arc](docs/captures/02-arc.png)

### Page de lecture d'un acte

![Acte](docs/captures/03-acte.png)

### Vue Univers — arbre des arcs

![Univers](docs/captures/04-univers.png)

### Tableau de bord admin

![Admin](docs/captures/05-admin.png)

### Ecriture Admin

![Ecriture](docs/captures/06-ecriture.png)

---

## ✦ Stack technique

| Élément | Choix | Pourquoi |
|---|---|---|
| **Frontend** | HTML, CSS, JS vanilla | Zéro build, facile à débugger, durable |
| **Base de données** | Supabase (PostgreSQL + Auth + RLS) | Gratuit, sécurisé, accessible partout |
| **Éditeur** | Quill | Open source, léger, marche bien sur mobile |
| **Hébergement** | Cloudflare Pages | Gratuit, pas de limite de crédits |
| **Scripts locaux** | Python 3 | Pour l'import et la sauvegarde |
| **Versionnement** | Git + GitHub | Sauvegarde et historique |

Aucun framework, aucune dépendance payante, aucun compte à créer pour les visiteurs.

---

## ✦ Structure du projet

```
kriegsenki/
├── site/                      # Tout ce qui est mis en ligne (et seulement ça)
│   ├── index.html             # Accueil public
│   ├── arc.html               # Page d'un arc
│   ├── acte.html              # Lecture d'un acte
│   ├── univers.html           # Vue Univers (arbre + filtres)
│   ├── manifest.webmanifest   # Installation sur l'écran d'accueil
│   ├── _redirects             # Anciennes adresses → nouvelles
│   │
│   ├── admin/                 # Espace auteur (connexion obligatoire)
│   │   ├── connexion.html
│   │   ├── tableau-de-bord.html
│   │   ├── ecrire.html        # Éditeur d'acte
│   │   ├── modifier-arc.html
│   │   ├── carnet.html
│   │   ├── bible.html
│   │   ├── fiche.html         # Une fiche de la bible
│   │   ├── recherche.html
│   │   ├── corbeille.html
│   │   ├── export.html        # EPUB, PDF, .txt
│   │   └── commentaires.html  # Modération
│   │
│   └── assets/
│       ├── js/                # config.js, api.js, nav.js, admin.js
│       ├── css/               # admin.css, theme.css
│       └── icones/
│
├── scripts/                   # Outils Python, lancés sur ton ordinateur
│   ├── importer.py            # .txt → Supabase
│   ├── analyser.py            # Diagnostic avant import
│   ├── sauvegarde.py          # Supabase → JSON
│   ├── restaurer.py           # JSON → Supabase
│   └── chemins.py             # Où sont imports/, sauvegardes/ et la config
│
├── supabase/                  # Historique SQL (tables, règles RLS, déclencheurs)
├── docs/                      # Captures d'écran, idées
├── wrangler.jsonc             # Déploiement Cloudflare : publie seulement site/
└── README.md
```

Dossiers **locaux, jamais sur Git** (à la racine) : `imports/` (fichiers .txt à importer), `sauvegardes/` (fichiers JSON) et `migrer_config.py` (clé secrète Supabase).

---

## ✦ Démarrage local

Pour lancer le site sur ton propre ordinateur :

1. Clone ce dépôt
2. Ouvre le dossier dans VS Code
3. Installe l'extension **Live Server**
4. Clic droit sur `site/index.html` → **Open with Live Server**

L'espace auteur est dans `site/admin/connexion.html`.

Les scripts se lancent depuis la racine du projet :

```
python scripts/importer.py
python scripts/sauvegarde.py
python scripts/restaurer.py
```

---

## ✦ Méthodologie

Ce projet suit une règle simple, appliquée sans exception :

> Un petit pas fiable vaut mieux qu'un grand pas ambitieux.

Chaque étape est petite, testable en moins d'une minute, et commitée avant de passer à la suivante. Aucun outil n'est supposé connu, aucune étape n'est sautée, aucun code partiel n'est livré sans contexte.

---

## ✦ Auteur

**Keogo811** — écriture, développement, design.

---

*Krieg Senki est un projet personnel. Les textes, personnages et univers présentés sont protégés par le droit d'auteur. Le code lui peut être reutiliser si une notice est donné dans le code modifié, et un message à l'auteur.*