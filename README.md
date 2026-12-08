# Krieg Senki

> Plateforme personnelle pour écrire, ranger et partager un univers romanesque.

**Krieg Senki** est le site d'une franchise d'écriture personnelle : à terme des centaines d'arcs narratifs, découpés en actes, reliés par une chronologie, des lieux, des personnages et des thèmes. Il a deux faces :

- un **site public** où n'importe qui peut lire les arcs publiés, sans compte ;
- un **espace auteur** privé, pensé d'abord pour écrire, y compris sur téléphone.

Zéro budget, zéro framework, zéro étape de build : du HTML, du CSS et du JavaScript « à la main », une base Supabase gratuite et un hébergement Cloudflare gratuit.

**Site en ligne :** [kriegsenki.keogo.workers.dev](https://kriegsenki.keogo.workers.dev)

---

## Sommaire

1. [Fonctionnalités](#-fonctionnalités)
2. [Captures d'écran](#-captures-décran)
3. [Stack technique](#-stack-technique)
4. [Architecture](#-architecture)
5. [Structure du projet](#-structure-du-projet)
6. [Démarrage, déploiement et scripts](#-démarrage-déploiement-et-scripts)
7. [Sécurité](#-sécurité)
8. [Problèmes rencontrés et leçons](#-problèmes-rencontrés-et-leçons)
9. [Limites connues](#-limites-connues)
10. [Intégrations futures](#-intégrations-futures)
11. [Écarté volontairement](#-écarté-volontairement)
12. [Méthode de travail](#-méthode-de-travail)
13. [Historique](#-historique)

---

## ✦ Fonctionnalités

### Site public

- **Accueil** : les arcs publiés, avec leur description courte.
- **Page d'arc** : synopsis, liste des actes.
- **Lecture d'un acte** : texte complet, acte précédent / suivant, réglages de lecture (thème sombre, sépia ou clair, taille du texte, largeur).
- **Vue Univers** : arbre des arcs avec déplacement, zoom et pincement au doigt ; filtres cumulables par tag et par thème ; au survol, les arcs qui partagent un tag s'éclairent.
- **Recherche** dans les titres des arcs et des actes.
- **Commentaires** sur les arcs et les actes, publiés seulement après modération.

### Espace auteur

- **Connexion** par email et mot de passe (Supabase Auth).
- **Tableau de bord** : boîtes, arcs et actes ; chaque ligne montre l'essentiel, les autres actions sont dans un menu « ⋯ » (monter, descendre, changer de boîte, exporter, supprimer…). Les boîtes et arcs ouverts sont mémorisés ; un champ filtre les arcs par titre.
- **Trois statuts** : publié, rédaction, brouillon. Seuls les brouillons sont cachés au public.
- **Éditeur d'acte** (Quill) : écriture sans cadre, fil d'Ariane « Arc / Acte n », acte précédent / suivant, `Ctrl+S`.
- **Édition d'un arc** : titre, description, synopsis, statut, boîte, arc parent, date dans l'univers, lieu, thèmes, tags.
- **Modération** des commentaires, avec réponse de l'auteur.

### Outils d'écriture

- **Reprendre l'écriture** : le dernier acte modifié en un clic, et les quatre précédents.
- **Sauvegarde automatique sur l'appareil** : le texte en cours est copié dans le navigateur 1,5 s après chaque frappe ; s'il n'a pas été enregistré (réseau coupé, onglet fermé), il est proposé au retour.
- **Historique des versions** : une copie de l'acte est gardée avant chaque enregistrement (au plus une toutes les 10 minutes) ; restauration en un clic.
- **Corbeille** : un acte supprimé, seul ou avec son arc, reste récupérable.
- **Compteur de mots** : par acte, par arc, au total, et mots écrits par jour sur 30 jours.
- **Mode concentration** : plein écran, seulement le texte (Échap pour sortir).
- **Réglages d'affichage** de l'éditeur : taille du texte, largeur de colonne.
- **Carnet** : idées rapides et notes d'auteur sur un arc ou un acte, à cocher une fois traitées.
- **Bible de l'univers** : fiches personnages, lieux, groupes, objets et termes, liées aux arcs, consultables depuis l'éditeur ; chaque fiche liste les actes qui la mentionnent.
- **Recherche complète** dans le texte de tous les actes, brouillons compris, ainsi que dans la bible et le carnet.
- **Export** d'un arc en EPUB (liseuse), PDF (impression) ou `.txt` (ré-importable).
- **Application sur l'écran d'accueil** du téléphone (Android : menu ⋮ → « Installer l'application » ; iPhone : Safari → Partager → « Sur l'écran d'accueil »).

### Outils locaux (Python)

- **Import** d'un arc entier depuis un fichier `.txt` : le synopsis et les actes sont découpés automatiquement.
- **Sauvegarde** de toute la base dans un fichier JSON daté, et **restauration** à partir de ce fichier.

---

## ✦ Captures d'écran

> Ces captures datent d'avant la refonte graphique de décembre 2026 (Arcs 28 à 30) : l'identité est la même, mais les boutons, menus et lignes du tableau de bord ont changé.

| Accueil | Page d'arc | Lecture |
|---|---|---|
| ![Accueil](docs/captures/01-accueil.png) | ![Arc](docs/captures/02-arc.png) | ![Acte](docs/captures/03-acte.png) |

| Vue Univers | Tableau de bord | Écriture |
|---|---|---|
| ![Univers](docs/captures/04-univers.png) | ![Admin](docs/captures/05-admin.png) | ![Écriture](docs/captures/06-ecriture.png) |

---

## ✦ Stack technique

| Élément | Choix | Pourquoi |
|---|---|---|
| Interface | HTML, CSS, JavaScript sans framework | Aucun build, débogage direct dans le navigateur, reprise possible par n'importe qui |
| Base de données et comptes | [Supabase](https://supabase.com) (PostgreSQL, Auth, règles RLS) | Gratuit, sécurisé au niveau de chaque ligne, accessible depuis le navigateur |
| Éditeur de texte | [Quill](https://quilljs.com) 2 | Open source, léger, utilisable au doigt |
| Hébergement | Cloudflare Workers (fichiers statiques) | Gratuit, sans limite de crédits mensuels, redéploie à chaque fusion sur `main` |
| Scripts | Python 3, bibliothèque standard uniquement | Rien à installer |
| Versions | Git et GitHub | Historique, branches, Pull Requests |

Le seul compromis assumé : pas de React ni d'outillage moderne. En échange, aucune dépendance fragile et rien à compiler.

---

## ✦ Architecture

```
 Navigateur (visiteur ou auteur)
   │  charge les pages statiques
   ▼
 Cloudflare ── publie uniquement le dossier site/
   │
   │  les pages appellent directement l'API Supabase
   ▼
 Supabase (PostgreSQL)
   ├─ règles RLS sur chaque table : le visiteur anonyme ne lit que
   │  ce qui n'est pas en brouillon ; l'auteur connecté a tous les droits
   └─ déclencheurs : copie avant modification, corbeille, statistiques

 Ordinateur de l'auteur
   └─ scripts/ (Python) ── clé secrète locale ──► Supabase (import, sauvegarde, restauration)
```

Aucun serveur à soi : le site tourne même ordinateur éteint. Aucune donnée personnelle n'est collectée chez les visiteurs.

### Données

| Table | Contenu | Visible par un visiteur |
|---|---|---|
| `boites` | Rangements nommés des arcs | oui |
| `arcs` | Titre, description, synopsis, statut, ordre, boîte, parent, date, lieu, thèmes, tags | oui, sauf brouillons |
| `actes` | Arc, numéro, titre, texte, statut, nombre de mots (calculé) | oui, sauf brouillons |
| `commentaires` | Commentaires des lecteurs et réponses de l'auteur | seulement les approuvés ; un visiteur ne peut créer qu'un commentaire « en attente » |
| `versions_actes` | Copies des actes avant modification ou suppression | non |
| `notes` | Carnet et notes d'auteur | non |
| `fiches`, `fiches_arcs` | Bible de l'univers et liens avec les arcs | non |
| `stats_ecriture` | Mots écrits par jour | non |

Le détail SQL (tables, règles, déclencheurs) est dans [`supabase/`](supabase/).

---

## ✦ Structure du projet

```
kriegsenki/
├── site/                      # Seul dossier mis en ligne
│   ├── index.html             # Accueil public
│   ├── arc.html               # Page d'un arc
│   ├── acte.html              # Lecture d'un acte
│   ├── univers.html           # Vue Univers
│   ├── manifest.webmanifest   # Installation sur l'écran d'accueil
│   ├── _redirects             # Anciennes adresses → nouvelles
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
│   │   ├── export.html
│   │   └── commentaires.html  # Modération
│   └── assets/
│       ├── js/                # config.js, api.js, nav.js, admin.js
│       ├── css/               # admin.css, theme.css
│       └── icones/
├── scripts/                   # Outils Python lancés en local
│   ├── importer.py
│   ├── analyser.py            # Diagnostic avant import
│   ├── sauvegarde.py
│   ├── restaurer.py
│   └── chemins.py             # Emplacement des dossiers et de la configuration
├── supabase/                  # Historique SQL
├── docs/                      # Captures, idées
├── wrangler.jsonc             # Cloudflare : ne publier que site/
└── README.md
```

Restent **sur l'ordinateur, jamais sur Git** (à la racine) : `migrer_config.py` (clé secrète), `imports/` (fichiers `.txt` à importer) et `sauvegardes/` (fichiers JSON).

---

## ✦ Démarrage, déploiement et scripts

### En local

1. Cloner le dépôt et l'ouvrir dans VS Code.
2. Installer l'extension **Live Server**.
3. Clic droit sur `site/index.html` → **Open with Live Server**.
4. L'espace auteur est à `site/admin/connexion.html`.

Live Server est indispensable : ouvert directement depuis le disque (`file://`), le navigateur bloque une partie des appels.

### Mise en ligne

Chaque fusion sur `main` redéploie le site sur Cloudflare, qui lit `wrangler.jsonc` et publie seulement `site/`. Avant de fusionner :

- aucun secret dans les fichiers (configuration, imports, sauvegardes) ;
- le site marche en local ;
- l'affichage est correct sur téléphone et en navigation privée (sans être connecté).

### Scripts

Créer à la racine un fichier `migrer_config.py` (il est ignoré par Git) :

```python
SUPABASE_URL = "https://<projet>.supabase.co"
SUPABASE_SERVICE_KEY = "sb_secret_…"   # clé secrète : ne jamais la publier
```

Puis, depuis la racine du projet :

```
python scripts/importer.py      # importe les .txt du dossier imports/
python scripts/sauvegarde.py    # écrit sauvegardes/sauvegarde_<date>.json
python scripts/restaurer.py     # réinjecte une sauvegarde (demande confirmation)
```

**Format d'import :** un fichier `.txt` par arc. Tout ce qui précède le premier acte devient le synopsis ; chaque ligne qui commence par « Acte » ouvre un nouvel acte. Aucune numérotation manuelle n'est nécessaire. Un arc exporté en `.txt` depuis l'espace auteur suit ce même format.

**Routine conseillée :** une sauvegarde par semaine, et toujours avant une modification importante. La restauration vérifie le fichier avant d'effacer quoi que ce soit.

---

## ✦ Sécurité

- **Deux clés Supabase, deux usages.** La clé *publique* (`site/assets/js/config.js`) est visible par tout le monde : c'est normal, la protection vient des règles RLS. La clé *secrète* passe outre ces règles : elle ne vit que dans `migrer_config.py`, sur l'ordinateur de l'auteur.
- **RLS sur toutes les tables**, avec des règles écrites pour les deux rôles : anonyme et connecté.
- **Les tables privées** (versions, carnet, bible, statistiques) sont fermées au rôle anonyme, en plus des règles.
- **Commentaires** : un visiteur peut seulement créer un commentaire en attente, de 1 à 2 000 caractères, sans réponse d'auteur. L'affichage utilise du texte brut (aucun HTML injecté).
- **Seul `site/` est en ligne** : les scripts, le SQL et les notes ne sont pas publiés par le site. Le dépôt GitHub étant public, ils restent lisibles sur GitHub, sans secret dedans.

---

## ✦ Problèmes rencontrés et leçons

**L'auteur connecté voyait le site comme un visiteur… ou pas.**
Une fois connecté, les requêtes passent avec le rôle *authentifié*, pas *anonyme*. Une règle écrite seulement pour l'anonyme ne s'applique donc pas à l'auteur, qui voyait alors des brouillons sur les pages publiques. *Leçon :* écrire chaque règle pour les deux rôles, et filtrer aussi explicitement dans la requête (`statut != brouillon`) quand on veut un comportement public.

**Les fichiers ne se chargeaient pas en local.**
Ouvert en `file://`, le navigateur refuse certains chargements. *Leçon :* toujours tester avec un petit serveur local (Live Server).

**Le découpage des actes cassait sur les apostrophes** (Arc 4). *Leçon :* tester l'import sur un vrai texte, avec ponctuation, avant de faire confiance au parseur ; d'où le script `analyser.py`.

**Une clé secrète publiée sans le savoir** (Arc 4, découvert et corrigé à l'Arc 12).
`migrer_config.py` était bien ignoré par Git, mais pas sa version compilée par Python, `__pycache__/migrer_config.cpython-314.pyc`, qui contenait la clé en clair et a été poussée sur un dépôt public. *Correction :* clé révoquée et remplacée dans Supabase, `__pycache__/` et `*.pyc` ajoutés au `.gitignore`. *Leçon :* ignorer un fichier secret ne suffit pas, il faut aussi ignorer tout ce qui en dérive ; et une clé publiée se change, la retirer de Git ne suffit pas.

**Un visiteur pouvait écrire une fausse « réponse de l'auteur ».**
La règle des commentaires anonymes ne vérifiait que le statut. *Correction :* la règle impose aussi une réponse vide et une longueur maximale.

**Une fonction interne appelable par tout le monde.**
`rls_auto_enable()` (ajoutée par Supabase) était exposée par l'API. *Correction :* droits d'exécution retirés. *Leçon :* lancer régulièrement les « advisors » de sécurité de Supabase.

**Une sauvegarde qui n'avait jamais été restaurée.**
L'export existait, mais il oubliait les commentaires, alors que supprimer un acte supprime ses commentaires en cascade : une restauration les aurait effacés sans prévenir. En la testant on a aussi trouvé que :
- Supabase renvoie **au plus 1 000 lignes** par requête : il faut lire par pages ;
- un arc doit être inséré **après son arc parent** ;
- les **colonnes calculées** (nombre de mots, identifiants automatiques) ne peuvent pas être réinsérées ;
- supprimer les actes déclenche la corbeille, ce qui crée des copies parasites à nettoyer.

*Leçon :* une sauvegarde n'existe vraiment qu'une fois sa restauration testée.

**Du texte perdu sur téléphone.**
Le réseau qui coupe au moment d'enregistrer, ou un onglet tué en arrière-plan, faisait perdre ce qui venait d'être écrit. *Correction :* copie automatique dans le navigateur, proposée au retour, plus l'historique des versions côté base.

**La barre d'outils de l'éditeur passait sous la barre du haut** quand celle-ci tenait sur deux lignes (téléphone). *Correction :* la hauteur est mesurée en JavaScript au lieu d'être fixée à la main.

**Un rouge illisible.**
Le texte rouge vif avait un contraste de 2,6:1 sur le fond, pour un minimum recommandé de 4,5:1. *Correction :* le texte passe à `#e05a6a` ; les bordures et les fleurs gardent le rouge d'origine.

**Un design beau mais fatigant pour travailler.**
Les majuscules espacées sur tous les boutons, les cadres dans des cadres et le rouge utilisé partout fatiguaient pendant l'écriture. Une maquette avant / après a été faite avant de toucher au code. Deux pistes ont été essayées puis rejetées : atténuer le décor et éclaircir le texte (trop vif pour les yeux). La version retenue garde le décor, les couleurs et la police d'origine, et allège seulement l'interface. *Leçon :* valider une maquette avant de coder une refonte ; l'identité visuelle et le confort de travail ne s'opposent pas.

**La base « disparue ».**
Sur l'offre gratuite, Supabase met le projet en pause après une période d'inactivité : il faut quelques minutes pour qu'il redémarre (état « COMING_UP »).

**Tout le dépôt était publié en ligne.**
Avec tous les fichiers à la racine, Cloudflare publiait aussi les scripts Python, le SQL et les notes. *Correction :* tout le site est dans `site/`, et `wrangler.jsonc` ne publie que ce dossier.

**Cloudflare retire `.html` des adresses.**
`/acte.html` peut devenir `/acte`, et le code qui comparait le nom de la page ne reconnaissait plus rien. *Correction :* la comparaison accepte les deux formes.

**L'export EPUB transformait les listes à puces en listes numérotées.**
Quill 2 écrit les puces sous la forme `<ol><li data-list="bullet">`. *Correction :* conversion en `<ul>` avant l'export.

---

## ✦ Limites connues

**Sécurité**
- **Tout compte connecté a tous les droits.** Les règles « auteur » s'appliquent à n'importe quel compte authentifié. Il faut que l'inscription libre soit désactivée dans Supabase (Authentication → Sign In / Providers → *Allow new users to sign up*), ou que les règles soient limitées à un compte précis (voir les intégrations futures).
- **La protection contre les mots de passe ayant fuité** (vérification HaveIBeenPwned) n'est pas activée.
- **Commentaires sans anti-spam** : la modération bloque la publication, mais rien n'empêche quelqu'un d'envoyer des centaines de commentaires en attente.

**Données et outils**
- **Recherche** sensible aux accents (« eleve » ne trouve pas « élève »), et un mot coupé par une mise en forme (moitié en gras) n'est pas trouvé.
- **Historique** : au plus une version toutes les 10 minutes par acte. Les changements faits à l'intérieur de cette fenêtre ne sont pas conservés séparément.
- **Corbeille** : les actes d'un arc supprimé sont récupérables, mais pas la fiche de l'arc lui-même (titre, synopsis, tags).
- **Sauvegarde manuelle** : rien n'est sauvegardé automatiquement hors de Supabase.
- **Offre gratuite Supabase** : mise en pause après une période d'inactivité, 500 Mo de base.

**Site et application**
- **Pas de mode hors-ligne** : l'application installée a besoin du réseau. Le texte en cours est quand même protégé par la copie locale.
- **Pas de suivi des erreurs** côté visiteur : une page cassée chez un lecteur ne laisse aucune trace.
- **Pas de tests automatisés dans le dépôt** : les vérifications sont faites à chaque étape (navigateur, téléphone, navigation privée), mais pas rejouées automatiquement.
- **Accessibilité** : contrastes, focus clavier, boutons de repli et menus sont accessibles ; l'arbre de la Vue Univers ne se pilote pas encore au clavier et aucun test avec un lecteur d'écran n'a été fait.
- **Captures d'écran** à refaire depuis la refonte graphique.

---

## ✦ Intégrations futures

Classées de la plus utile à la plus lointaine.

**Sécurité et fiabilité**
- Limiter les droits d'écriture au seul compte de l'auteur (table `admins` ou identifiant fixe dans les règles RLS).
- Sauvegarde automatique planifiée (GitHub Actions, chaque semaine, fichier chiffré).
- Anti-spam des commentaires (Cloudflare Turnstile, gratuit) et limite d'envois par visiteur.
- Tests automatiques des pages (Playwright) lancés à chaque Pull Request.
- Suivi des erreurs côté visiteur, si le site s'ouvre à un public plus large.

**Écriture**
- Comparaison visuelle entre deux versions d'un acte (ce qui a été ajouté ou retiré).
- Recherche insensible aux accents, puis recherche plein texte en français.
- Liens automatiques entre la bible et le texte : un nom de personnage reconnu dans l'acte ouvre sa fiche.
- Chronologie de l'univers construite à partir des dates des arcs.
- Statistiques par arc et objectifs d'écriture (mots par jour ou par semaine).
- Corbeille complète : garder aussi la fiche d'un arc supprimé.
- Mode hors-ligne : écrire sans réseau, enregistrement à la reconnexion.

**Lecture**
- Marque-page : retrouver l'endroit où sa lecture s'était arrêtée (idée notée dans `docs/idees.txt`).
- Export d'un livre complet (plusieurs arcs dans un seul EPUB).
- Domaine personnalisé à la place de l'adresse `workers.dev`.

**Mis de côté pour l'instant** (proposés puis non retenus) : raccourcis clavier globaux, navigation au clavier dans l'arbre de la Vue Univers.

---

## ✦ Écarté volontairement

- Comptes visiteurs : la lecture reste libre et anonyme.
- CMS ou framework : la simplicité passe avant.
- JavaScript lourd côté lecteur.
- Toute dépendance payante.
- Toute nouvelle technologie quand une solution plus simple existe.

---

## ✦ Méthode de travail

> Un petit pas fiable vaut mieux qu'un grand pas ambitieux.

- Chaque étape a un seul objectif, se teste en moins d'une minute et est validée avant la suivante.
- Un commit par étape, nommé `Arc X : description`. Les gros changements passent par une branche et une Pull Request, fusionnée après vérification.
- Aucun outil n'est supposé connu, aucune étape n'est sautée. Quand un choix technique a un compromis, il est expliqué en une phrase.
- Quand quelque chose casse : lire l'erreur dans la console du navigateur, regarder l'onglet Réseau, tester une seule hypothèse à la fois, ne jamais empiler plusieurs corrections sans vérifier.
- À chaque palier : tester sur téléphone, en navigation privée, vérifier qu'aucun contenu privé ne fuit, et vérifier le rendu des textes longs.

### Checklist réutilisable pour un autre projet

1. **Avant de commencer** : le problème, l'utilisateur, la version minimale, ce qui est hors périmètre. La stack la plus simple possible, Git dès le premier jour.
2. **Pendant** : un petit pas à la fois, un commit par étape validée, le serveur local comme outil de test.
3. **Sécurité** : règles de sécurité pour chaque rôle, filtrage aussi dans les requêtes, configuration publique et secrète séparées, `.gitignore` qui couvre les fichiers dérivés (cache, versions compilées).
4. **Sauvegardes** : en faire, et **tester la restauration**.

---

## ✦ Historique

| Arcs | Étape |
|---|---|
| 1 à 4 | Pages publiques, import des `.txt`, découpage des actes |
| 5 | Tableau de bord, éditeur Quill, création, suppression et réordonnancement, boîtes, brouillons cachés |
| 7 à 8 | Décor (éclats de miroir, lycoris, étoiles), Vue Univers, filtres, menu public |
| 9 | Import direct dans Supabase, script de sauvegarde |
| 10 | Restauration, réglages de lecture, recherche publique |
| 11 | Commentaires et modération |
| 12 | Retrait du cache Python qui contenait la clé secrète |
| 13 à 23 | Outils d'écriture : versions, corbeille, carnet, bible, statistiques, recherche, export, sauvegarde complète |
| 24 à 27 | Application installable, dialogues dans la page, accessibilité, lien « Modifier » pour l'auteur |
| 28 à 30 | Refonte graphique douce de l'interface |
| 31 | Restructuration des dossiers, seul `site/` est publié |
| 32 | Ce README |

---

## ✦ Auteur

**Keogo811** — écriture, développement, design.

---

*Krieg Senki est un projet personnel. Les textes, personnages et univers présentés sont protégés par le droit d'auteur. Le code, lui, peut être réutilisé à condition d'indiquer sa provenance dans le code modifié et d'en informer l'auteur.*
