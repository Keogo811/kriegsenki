// ============================================================
// ADMIN — Outils communs des pages privées
// ------------------------------------------------------------
// À charger APRÈS ../assets/js/api.js. Fournit :
//  - exigerConnexion()      : renvoie vers connexion.html si non connecté
//  - afficherNavAdmin(id)   : barre de navigation entre les outils
//  - compterMots(texte)     : même règle que la base (compter_mots)
//  - widget de notes d'auteur réutilisable (monterNotes)
//  - petites fonctions de mise en forme
// ============================================================

async function exigerConnexion() {
    const { data } = await sb.auth.getSession();
    if (!data || !data.session || !data.session.user) {
        window.location.replace("connexion.html");
        return null;
    }
    return data.session.user;
}

// ---------- Navigation ----------

const PAGES_ADMIN = [
    { href: "tableau-de-bord.html", label: "Tableau de bord" },
    { href: "carnet.html", label: "Carnet" },
    { href: "bible.html", label: "Bible" },
    { href: "recherche.html", label: "Recherche" },
    { href: "corbeille.html", label: "Corbeille" },
    { href: "commentaires.html", label: "Commentaires" }
];

// Insère la barre juste après l'élément indiqué (en général le <header>)
function afficherNavAdmin(apresElement) {
    // Avec ou sans ".html" : Cloudflare peut retirer l'extension de l'adresse
    const page = (window.location.pathname.split("/").pop() || "tableau-de-bord").replace(/\.html$/, "") + ".html";
    const nav = document.createElement("nav");
    nav.className = "ks-nav";
    nav.setAttribute("aria-label", "Outils d'écriture");

    PAGES_ADMIN.forEach(function (p) {
        const a = document.createElement("a");
        a.href = p.href;
        a.textContent = p.label;
        if (p.href === page) {
            a.className = "actif";
            a.setAttribute("aria-current", "page");
        }
        nav.appendChild(a);
    });

    const sep = document.createElement("span");
    sep.className = "ks-nav-sep";
    nav.appendChild(sep);

    const site = document.createElement("a");
    site.href = "../index.html";
    site.textContent = "Voir le site ↗";
    nav.appendChild(site);

    if (apresElement && apresElement.parentNode) {
        apresElement.parentNode.insertBefore(nav, apresElement.nextSibling);
    } else {
        document.body.insertBefore(nav, document.body.firstChild);
    }
    // Les pages admin « simples » reçoivent le bandeau miroir du site
    if (document.body.classList.contains("page-admin")) {
        nav.parentNode.insertBefore(creerBandeauMiroir(), nav.nextSibling);
    }
    return nav;
}

// Bandeau décoratif : fêlure de miroir, éclats et lycoris (même univers que le tableau de bord)
function creerBandeauMiroir() {
    const NS = "http://www.w3.org/2000/svg";
    const div = document.createElement("div");
    div.className = "ks-bandeau-miroir";
    div.setAttribute("aria-hidden", "true");
    const petales = [
        "M50,50 C48,38 44,24 40,10 C38,3 42,0 45,4 C50,16 54,32 50,50 Z",
        "M50,50 C60,42 74,32 88,22 C94,18 97,22 93,25 C80,34 64,44 50,50 Z",
        "M50,50 C62,56 78,62 94,66 C100,68 98,72 93,71 C76,68 60,60 50,50 Z",
        "M50,50 C52,62 56,76 60,90 C62,97 58,100 55,96 C50,84 46,68 50,50 Z",
        "M50,50 C40,58 24,64 8,66 C2,68 2,72 8,71 C24,68 40,60 50,50 Z",
        "M50,50 C38,42 24,34 8,25 C2,22 2,26 8,28 C24,36 40,44 50,50 Z"
    ];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 1200 90");
    svg.setAttribute("preserveAspectRatio", "xMidYMin slice");
    svg.innerHTML =
        '<defs><linearGradient id="ksFond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0a12"/><stop offset="1" stop-color="#17131d" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="ksEclat" x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#e8e8f4" stop-opacity="0.95"/><stop offset="0.5" stop-color="#a8a8b8" stop-opacity="0.55"/><stop offset="1" stop-color="#4a4258" stop-opacity="0.9"/></linearGradient>' +
        '<g id="ksFleur"><g fill="#8c1a28" fill-opacity="0.9" stroke="#b01828" stroke-width="0.6">' +
        petales.map(function (d) { return '<path d="' + d + '"/>'; }).join("") +
        '</g><circle cx="50" cy="50" r="2" fill="#e8e0d4"/></g></defs>' +
        '<rect width="1200" height="90" fill="url(#ksFond)"/>' +
        '<polyline points="0,8 60,22 118,14 176,34 232,20 300,38 352,24 410,30 470,12 530,30 590,22 650,40 712,26 770,34 830,16 890,32 950,24 1010,38 1068,20 1130,30 1200,14" fill="none" stroke="#c8c8d4" stroke-opacity="0.75" stroke-width="1"/>' +
        '<polyline points="176,34 190,52 214,58" fill="none" stroke="#a8a8b8" stroke-opacity="0.45" stroke-width="0.6"/>' +
        '<polyline points="650,40 660,60 690,66" fill="none" stroke="#a8a8b8" stroke-opacity="0.45" stroke-width="0.6"/>' +
        '<polyline points="1010,38 1018,56" fill="none" stroke="#a8a8b8" stroke-opacity="0.45" stroke-width="0.6"/>' +
        [[70, 6, 0.62], [300, 26, 0.36], [520, 4, 0.5], [760, 24, 0.4], [960, 2, 0.6], [1140, 22, 0.34]].map(function (f) {
            return '<use href="#ksFleur" transform="translate(' + f[0] + ' ' + f[1] + ') scale(' + f[2] + ')"/>';
        }).join("") +
        [[232, 16, 0.12], [470, 8, 0.1], [830, 12, 0.13], [1068, 16, 0.1]].map(function (e) {
            return '<polygon transform="translate(' + e[0] + ' ' + e[1] + ') scale(' + e[2] + ')" points="50,6 84,34 68,86 22,72 14,26" fill="url(#ksEclat)" stroke="#e8e8f4" stroke-opacity="0.8" stroke-width="4"/>';
        }).join("");
    div.appendChild(svg);
    return div;
}

// ---------- Texte ----------

// Même règle que la fonction SQL compter_mots : on coupe sur les espaces
function compterMots(texte) {
    const propre = (texte || "").replace(/\s+/g, " ").trim();
    return propre ? propre.split(" ").length : 0;
}

function htmlVersTexte(html) {
    const div = document.createElement("div");
    div.innerHTML = (html || "").replace(/<\/(p|h[1-6]|li|blockquote)>/gi, "$&\n").replace(/<br\s*\/?>/gi, "\n");
    return (div.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
}

function formaterNombre(n) {
    return (n || 0).toLocaleString("fr-FR");
}

function pluriel(n, singulier, plurielMot) {
    return formaterNombre(n) + " " + (Math.abs(n) > 1 ? (plurielMot || singulier + "s") : singulier);
}

function formaterDate(iso, avecHeure) {
    if (!iso) return "";
    const d = new Date(iso);
    let s = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    if (avecHeure !== false) {
        s += " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    }
    return s;
}

function dateRelative(iso) {
    if (!iso) return "";
    const ecart = (Date.now() - new Date(iso).getTime()) / 1000;
    if (ecart < 60) return "à l'instant";
    if (ecart < 3600) return "il y a " + Math.floor(ecart / 60) + " min";
    if (ecart < 86400) return "il y a " + Math.floor(ecart / 3600) + " h";
    if (ecart < 86400 * 2) return "hier";
    if (ecart < 86400 * 30) return "il y a " + Math.floor(ecart / 86400) + " jours";
    return "le " + formaterDate(iso, false);
}

// Jour au format AAAA-MM-JJ, à l'heure de Paris (comme la base)
function jourParis(date) {
    const parties = new Intl.DateTimeFormat("fr-CA", {
        timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(date || new Date());
    return parties; // le format "fr-CA" donne déjà AAAA-MM-JJ
}

// Extrait un passage autour du mot cherché, avec le mot surligné (sans HTML injecté)
function extraitSurligne(texte, recherche, largeur) {
    const element = document.createElement("span");
    const t = texte || "";
    const idx = t.toLowerCase().indexOf((recherche || "").toLowerCase());
    if (idx < 0) {
        element.textContent = t.slice(0, largeur || 160) + (t.length > (largeur || 160) ? "…" : "");
        return element;
    }
    const marge = Math.floor((largeur || 160) / 2);
    const debut = Math.max(0, idx - marge);
    const fin = Math.min(t.length, idx + recherche.length + marge);
    element.appendChild(document.createTextNode((debut > 0 ? "…" : "") + t.slice(debut, idx)));
    const mark = document.createElement("mark");
    mark.className = "ks-surligne";
    mark.textContent = t.slice(idx, idx + recherche.length);
    element.appendChild(mark);
    element.appendChild(document.createTextNode(t.slice(idx + recherche.length, fin) + (fin < t.length ? "…" : "")));
    return element;
}

// ---------- Stockage local (protégé : certains navigateurs le bloquent) ----------

function lireLocal(cle) {
    try {
        const brut = window.localStorage.getItem(cle);
        return brut ? JSON.parse(brut) : null;
    } catch (e) { return null; }
}

function ecrireLocal(cle, valeur) {
    try {
        window.localStorage.setItem(cle, JSON.stringify(valeur));
        return true;
    } catch (e) { return false; }
}

function effacerLocal(cle) {
    try { window.localStorage.removeItem(cle); } catch (e) { /* rien */ }
}

// ---------- Tiroir latéral ----------

function creerTiroir(titre) {
    const fond = document.createElement("div");
    fond.className = "ks-tiroir-fond";

    const tiroir = document.createElement("aside");
    tiroir.className = "ks-tiroir";
    tiroir.setAttribute("role", "dialog");
    tiroir.setAttribute("aria-label", titre);

    const tete = document.createElement("div");
    tete.className = "ks-tiroir-tete";
    const t = document.createElement("span");
    t.className = "ks-tiroir-titre";
    t.textContent = titre;
    const fermer = document.createElement("button");
    fermer.className = "ks-tiroir-fermer";
    fermer.type = "button";
    fermer.textContent = "×";
    fermer.setAttribute("aria-label", "Fermer");
    tete.appendChild(t);
    tete.appendChild(fermer);

    const corps = document.createElement("div");
    corps.className = "ks-tiroir-corps";

    tiroir.appendChild(tete);
    tiroir.appendChild(corps);
    document.body.appendChild(fond);
    document.body.appendChild(tiroir);

    const api = {
        corps: corps,
        ouvert: false,
        ouvrir: function () {
            fond.classList.add("ouvert");
            tiroir.classList.add("ouvert");
            api.ouvert = true;
            fermer.focus();
        },
        fermer: function () {
            fond.classList.remove("ouvert");
            tiroir.classList.remove("ouvert");
            api.ouvert = false;
        }
    };
    fond.addEventListener("click", api.fermer);
    fermer.addEventListener("click", api.fermer);
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && api.ouvert) { e.stopPropagation(); api.fermer(); }
    }, true);
    return api;
}

// ---------- Widget : notes d'auteur ----------
// conteneur : élément où afficher les notes
// options   : { titre, arcId, acteId, lienCible(note) }
// Les notes sont privées : seules les personnes connectées les voient.

function monterNotes(conteneur, options) {
    conteneur.classList.add("ks-notes");
    conteneur.innerHTML = "";

    const titre = document.createElement("p");
    titre.className = "ks-notes-titre";
    titre.textContent = options.titre || "Notes d'auteur (privées)";
    conteneur.appendChild(titre);

    const liste = document.createElement("div");
    conteneur.appendChild(liste);

    const ajout = document.createElement("form");
    ajout.className = "ks-note-ajout";
    const zone = document.createElement("textarea");
    zone.placeholder = "Une idée, une chose à corriger, une incohérence…";
    zone.rows = 2;
    const bouton = document.createElement("button");
    bouton.type = "submit";
    bouton.textContent = "Ajouter";
    ajout.appendChild(zone);
    ajout.appendChild(bouton);
    conteneur.appendChild(ajout);

    zone.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            ajout.requestSubmit();
        }
    });

    ajout.addEventListener("submit", async function (e) {
        e.preventDefault();
        const texte = zone.value.trim();
        if (!texte) return;
        bouton.disabled = true;
        try {
            await creerNote({
                contenu: texte,
                arc_id: options.arcId || null,
                acte_id: options.acteId || null
            });
            zone.value = "";
            await rafraichir();
        } catch (err) {
            signalerErreur("Note non enregistrée : " + err.message);
        } finally {
            bouton.disabled = false;
        }
    });

    async function rafraichir() {
        let notes;
        try {
            const filtre = options.acteId ? { acteId: options.acteId } : (options.arcId ? { arcId: options.arcId } : null);
            notes = await chargerNotes(filtre);
            // Sur un arc, on n'affiche que les notes de l'arc lui-même (pas celles de ses actes)
            if (!options.acteId && options.arcId) notes = notes.filter(function (n) { return !n.acte_id; });
        } catch (err) {
            liste.innerHTML = "";
            const p = document.createElement("p");
            p.className = "ks-note-meta";
            p.textContent = "Impossible de charger les notes : " + err.message;
            liste.appendChild(p);
            return;
        }
        liste.innerHTML = "";
        notes.forEach(function (note) { liste.appendChild(construireNote(note, rafraichir, options.lienCible)); });
    }

    rafraichir();
    return { rafraichir: rafraichir };
}

function construireNote(note, apresChangement, lienCible) {
    const ligne = document.createElement("div");
    ligne.className = "ks-note" + (note.faite ? " faite" : "") + (note.epinglee ? " epinglee" : "");

    const coche = document.createElement("input");
    coche.type = "checkbox";
    coche.checked = note.faite;
    coche.title = "Marquer comme traitée";
    coche.addEventListener("change", async function () {
        try {
            await modifierNote(note.id, { faite: coche.checked });
            apresChangement();
        } catch (err) { signalerErreur(err.message); }
    });
    ligne.appendChild(coche);

    const bloc = document.createElement("div");
    bloc.style.flex = "1 1 auto";
    const texte = document.createElement("div");
    texte.className = "ks-note-texte";
    texte.textContent = note.contenu;
    bloc.appendChild(texte);
    const meta = document.createElement("span");
    meta.className = "ks-note-meta";
    meta.textContent = dateRelative(note.created_at);
    if (lienCible) {
        const lien = lienCible(note);
        if (lien) {
            meta.appendChild(document.createTextNode(" · "));
            meta.appendChild(lien);
        }
    }
    bloc.appendChild(meta);
    ligne.appendChild(bloc);

    const actions = document.createElement("div");
    actions.className = "ks-note-actions";

    const btnEpingle = document.createElement("button");
    btnEpingle.type = "button";
    btnEpingle.textContent = note.epinglee ? "★" : "☆";
    btnEpingle.title = note.epinglee ? "Désépingler" : "Épingler en haut";
    btnEpingle.addEventListener("click", async function () {
        try {
            await modifierNote(note.id, { epinglee: !note.epinglee });
            apresChangement();
        } catch (err) { signalerErreur(err.message); }
    });
    actions.appendChild(btnEpingle);

    const btnModif = document.createElement("button");
    btnModif.type = "button";
    btnModif.textContent = "✎";
    btnModif.title = "Modifier";
    btnModif.addEventListener("click", async function () {
        const rep = await demanderFormulaire("Modifier la note", [
            { nom: "contenu", label: "Note", valeur: note.contenu, multiligne: true, requis: true }
        ], "Enregistrer");
        if (!rep || !rep.contenu || rep.contenu === note.contenu) return;
        try {
            await modifierNote(note.id, { contenu: rep.contenu });
            apresChangement();
        } catch (err) { signalerErreur(err.message); }
    });
    actions.appendChild(btnModif);

    const btnSuppr = document.createElement("button");
    btnSuppr.type = "button";
    btnSuppr.textContent = "×";
    btnSuppr.title = "Supprimer";
    btnSuppr.addEventListener("click", async function () {
        if (!await demanderConfirmation("Supprimer la note", note.contenu.slice(0, 160), "Supprimer")) return;
        try {
            await supprimerNote(note.id);
            apresChangement();
        } catch (err) { signalerErreur(err.message); }
    });
    actions.appendChild(btnSuppr);

    ligne.appendChild(actions);
    return ligne;
}

// ---------- Mise en place d'une page admin complète ----------
// Vérifie la connexion, affiche l'email, la navigation et branche "Déconnexion".
async function initPageAdmin() {
    const user = await exigerConnexion();
    if (!user) return null;
    const header = document.querySelector("header");
    const zoneUser = document.getElementById("header-user");
    if (zoneUser) zoneUser.textContent = user.email;
    afficherNavAdmin(header);
    const btn = document.getElementById("logout-btn");
    if (btn) {
        btn.addEventListener("click", async function () {
            await sb.auth.signOut();
            window.location.replace("connexion.html");
        });
    }
    return user;
}

// Transforme "a, b, c" en ["a", "b", "c"]
function listeDepuisTexte(valeur) {
    return (valeur || "")
        .split(",")
        .map(function (s) { return s.trim(); })
        .filter(function (s) { return s.length > 0; });
}

// ---------- Statuts lisibles ----------
const LIBELLES_STATUT = { publie: "Publié", redaction: "Rédaction", brouillon: "Brouillon" };
function libelleStatut(statut) {
    return LIBELLES_STATUT[statut] || statut || "";
}

// ---------- Boîtes de dialogue dans la page (remplacent prompt / confirm) ----------
// Utilisent l'élément <dialog> du navigateur : Échap ferme, le focus reste dedans.

function creerDialogue(titre) {
    const dlg = document.createElement("dialog");
    dlg.className = "ks-dialogue";
    const form = document.createElement("form");
    form.method = "dialog";
    const h = document.createElement("h2");
    h.className = "ks-dialogue-titre";
    h.id = "ks-dlg-" + Date.now().toString(36);
    h.textContent = titre;
    dlg.setAttribute("aria-labelledby", h.id);
    form.appendChild(h);
    dlg.appendChild(form);
    document.body.appendChild(dlg);
    return { dlg: dlg, form: form };
}

function boutonsDialogue(form, libelleOk, danger) {
    const pied = document.createElement("div");
    pied.className = "ks-dialogue-pied";
    const annuler = document.createElement("button");
    annuler.type = "button";
    annuler.className = "ks-dialogue-btn";
    annuler.textContent = "Annuler";
    const ok = document.createElement("button");
    ok.type = "submit";
    ok.value = "ok";
    ok.className = "ks-dialogue-btn principal" + (danger ? " danger" : "");
    ok.textContent = libelleOk || "Valider";
    pied.appendChild(annuler);
    pied.appendChild(ok);
    form.appendChild(pied);
    return { annuler: annuler, ok: ok };
}

// champs : [{ nom, label, valeur, aide, multiligne, requis }]
// Renvoie un objet { nom: valeur } ou null si annulé.
function demanderFormulaire(titre, champs, libelleOk) {
    return new Promise(function (resoudre) {
        const d = creerDialogue(titre);
        const entrees = {};
        champs.forEach(function (c, i) {
            const label = document.createElement("label");
            label.className = "ks-dialogue-label";
            label.textContent = c.label;
            const id = "ks-champ-" + i + "-" + Date.now().toString(36);
            label.htmlFor = id;
            const entree = document.createElement(c.options ? "select" : (c.multiligne ? "textarea" : "input"));
            if (c.options) {
                c.options.forEach(function (o) {
                    const opt = document.createElement("option");
                    opt.value = o.valeur;
                    opt.textContent = o.libelle;
                    entree.appendChild(opt);
                });
            } else if (!c.multiligne) {
                entree.type = "text";
            }
            entree.id = id;
            entree.className = "ks-dialogue-champ";
            entree.value = c.valeur || "";
            if (c.requis) entree.required = true;
            entree.autocomplete = "off";
            d.form.appendChild(label);
            d.form.appendChild(entree);
            if (c.aide) {
                const aide = document.createElement("span");
                aide.className = "ks-dialogue-aide";
                aide.textContent = c.aide;
                d.form.appendChild(aide);
            }
            entrees[c.nom] = entree;
        });
        const b = boutonsDialogue(d.form, libelleOk);
        let resultat = null;
        b.annuler.addEventListener("click", function () { d.dlg.close(); });
        d.form.addEventListener("submit", function (e) {
            // Champs requis vides : le navigateur bloque déjà l'envoi
            resultat = {};
            Object.keys(entrees).forEach(function (k) { resultat[k] = entrees[k].value.trim(); });
        });
        d.dlg.addEventListener("close", function () {
            d.dlg.remove();
            resoudre(resultat);
        });
        d.dlg.showModal();
        const premier = entrees[champs[0].nom];
        premier.focus();
        if (premier.select && premier.tagName !== "SELECT") premier.select();
    });
}

// Renvoie true si confirmé
function demanderConfirmation(titre, message, libelleOk, danger) {
    return new Promise(function (resoudre) {
        const d = creerDialogue(titre);
        if (message) {
            const p = document.createElement("p");
            p.className = "ks-dialogue-message";
            p.textContent = message;
            d.form.appendChild(p);
        }
        const b = boutonsDialogue(d.form, libelleOk || "Confirmer", danger !== false);
        let confirme = false;
        b.annuler.addEventListener("click", function () { d.dlg.close(); });
        d.form.addEventListener("submit", function () { confirme = true; });
        d.dlg.addEventListener("close", function () {
            d.dlg.remove();
            resoudre(confirme);
        });
        d.dlg.showModal();
        b.annuler.focus(); // par sécurité, le bouton par défaut est « Annuler »
    });
}

// Message d'erreur simple (remplace alert)
function signalerErreur(message) {
    return new Promise(function (resoudre) {
        const d = creerDialogue("Un problème est survenu");
        const p = document.createElement("p");
        p.className = "ks-dialogue-message";
        p.textContent = message;
        d.form.appendChild(p);
        const pied = document.createElement("div");
        pied.className = "ks-dialogue-pied";
        const ok = document.createElement("button");
        ok.type = "submit";
        ok.className = "ks-dialogue-btn principal";
        ok.textContent = "OK";
        pied.appendChild(ok);
        d.form.appendChild(pied);
        d.dlg.addEventListener("close", function () { d.dlg.remove(); resoudre(); });
        d.dlg.showModal();
        ok.focus();
    });
}


// ---------- Menu d'actions « ⋯ » ----------
// actions : [{ libelle, action, danger, desactive }] ; null = séparateur
// note : petit texte affiché en bas du menu (ex. l'identifiant)
let menuOuvert = null;

function fermerMenuOuvert() {
    if (!menuOuvert) return;
    menuOuvert.liste.hidden = true;
    menuOuvert.bouton.setAttribute("aria-expanded", "false");
    menuOuvert = null;
}

document.addEventListener("click", function (e) {
    if (menuOuvert && !menuOuvert.racine.contains(e.target)) fermerMenuOuvert();
});
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuOuvert) {
        const b = menuOuvert.bouton;
        fermerMenuOuvert();
        b.focus();
    }
});

function creerMenuActions(libelle, actions, note) {
    const racine = document.createElement("div");
    racine.className = "ks-menu";

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "ks-menu-bouton";
    bouton.textContent = "⋯";
    bouton.setAttribute("aria-label", libelle);
    bouton.setAttribute("aria-haspopup", "true");
    bouton.setAttribute("aria-expanded", "false");
    racine.appendChild(bouton);

    const liste = document.createElement("div");
    liste.className = "ks-menu-liste";
    liste.setAttribute("role", "menu");
    liste.hidden = true;
    racine.appendChild(liste);

    actions.forEach(function (a) {
        if (!a) {
            const sep = document.createElement("div");
            sep.className = "ks-menu-sep";
            liste.appendChild(sep);
            return;
        }
        const item = document.createElement("button");
        item.type = "button";
        item.setAttribute("role", "menuitem");
        item.className = "ks-menu-item" + (a.danger ? " danger" : "");
        item.textContent = a.libelle;
        item.disabled = !!a.desactive;
        item.addEventListener("click", function (e) {
            e.stopPropagation();
            fermerMenuOuvert();
            a.action();
        });
        liste.appendChild(item);
    });
    if (note) {
        const n = document.createElement("div");
        n.className = "ks-menu-note";
        n.textContent = note;
        liste.appendChild(n);
    }

    bouton.addEventListener("click", function (e) {
        e.stopPropagation();
        const ouvrir = liste.hidden;
        fermerMenuOuvert();
        if (!ouvrir) return;
        liste.hidden = false;
        bouton.setAttribute("aria-expanded", "true");
        // S'ouvre vers le haut s'il n'y a pas la place en dessous
        const r = bouton.getBoundingClientRect();
        liste.classList.toggle("vers-haut", window.innerHeight - r.bottom < liste.offsetHeight + 16);
        menuOuvert = { racine: racine, liste: liste, bouton: bouton };
        const premier = liste.querySelector(".ks-menu-item:not(:disabled)");
        if (premier) premier.focus();
    });

    // Flèches haut / bas pour parcourir le menu au clavier
    liste.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        const items = Array.from(liste.querySelectorAll(".ks-menu-item:not(:disabled)"));
        const i = items.indexOf(document.activeElement);
        const suivant = e.key === "ArrowDown" ? items[(i + 1) % items.length] : items[(i - 1 + items.length) % items.length];
        if (suivant) suivant.focus();
    });
    return racine;
}
