// ============================================================
// ADMIN — Outils communs des pages privées
// ------------------------------------------------------------
// À charger APRÈS data/api.js. Fournit :
//  - exigerConnexion()      : renvoie vers admin.html si non connecté
//  - afficherNavAdmin(id)   : barre de navigation entre les outils
//  - compterMots(texte)     : même règle que la base (compter_mots)
//  - widget de notes d'auteur réutilisable (monterNotes)
//  - petites fonctions de mise en forme
// ============================================================

async function exigerConnexion() {
    const { data } = await sb.auth.getSession();
    if (!data || !data.session || !data.session.user) {
        window.location.replace("admin.html");
        return null;
    }
    return data.session.user;
}

// ---------- Navigation ----------

const PAGES_ADMIN = [
    { href: "dashboard.html", label: "Tableau de bord" },
    { href: "carnet.html", label: "Carnet" },
    { href: "bible.html", label: "Bible" },
    { href: "recherche.html", label: "Recherche" },
    { href: "corbeille.html", label: "Corbeille" },
    { href: "moderation.html", label: "Commentaires" }
];

// Insère la barre juste après l'élément indiqué (en général le <header>)
function afficherNavAdmin(apresElement) {
    const page = window.location.pathname.split("/").pop() || "dashboard.html";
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
    site.href = "index.html";
    site.textContent = "Voir le site ↗";
    nav.appendChild(site);

    if (apresElement && apresElement.parentNode) {
        apresElement.parentNode.insertBefore(nav, apresElement.nextSibling);
    } else {
        document.body.insertBefore(nav, document.body.firstChild);
    }
    return nav;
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
            window.location.replace("admin.html");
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
            const entree = document.createElement(c.multiligne ? "textarea" : "input");
            if (!c.multiligne) entree.type = "text";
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
        if (premier.select) premier.select();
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
