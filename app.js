/* Média Sahel — plateforme d'édition.
   Tout fonctionne dans le navigateur : les contenus sont enregistrés dans localStorage.
   Claude est appelé par /api/claude (fonction Vercel). Si elle n'est pas joignable
   (aperçu local, pas encore déployé), une réponse de démonstration est fabriquée ici. */
(function () {
  "use strict";

  const CLE_STOCKAGE = "mediasahel.redaction.v1";
  const MAX_VERSIONS = 30;
  const STATUTS = window.EXEMPLES.statuts;
  const CANAUX = window.EXEMPLES.canaux;

  /* ---------- Outils ---------- */
  const $ = (sel) => document.querySelector(sel);
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const echapper = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const jourISO = (decalage) => { const d = new Date(); d.setDate(d.getDate() + decalage); return d.toISOString().slice(0, 10); };
  const dateCourte = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "";
  const quand = (ts) => new Date(ts).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const statut = (sid) => STATUTS.find((s) => s.id === sid) || STATUTS[0];
  const indexStatut = (sid) => STATUTS.findIndex((s) => s.id === sid);

  function toast(message) {
    const t = $("#toast");
    t.textContent = message; t.hidden = false;
    clearTimeout(toast.minuterie);
    toast.minuterie = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Stockage (localStorage) ---------- */
  function contenusExemples() {
    const maintenant = Date.now();
    return window.EXEMPLES.contenus.map((c, i) => {
      const cree = maintenant - (8 - i) * 86400000;
      return {
        id: id() + i, titre: c.titre, corps: c.corps, auteur: c.auteur, canal: c.canal,
        statut: c.statut, echeance: jourISO(c.jours), modifie: cree,
        commentaires: c.commentaires.map((m) => ({ id: id(), auteur: m.auteur, texte: m.texte, date: maintenant + m.jours * 86400000 })),
        versions: [{ date: cree, titre: c.titre, corps: c.corps, auteur: c.auteur, note: "Première version" }]
      };
    });
  }

  let memoireSeule = false; // vrai si le navigateur refuse localStorage (navigation privée…)
  function charger() {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (brut) return JSON.parse(brut);
    } catch (e) { memoireSeule = true; }
    return contenusExemples();
  }
  function sauver() {
    try { localStorage.setItem(CLE_STOCKAGE, JSON.stringify(contenus)); }
    catch (e) { memoireSeule = true; }
    $("#stockage").textContent = memoireSeule ? "Non enregistré (stockage bloqué)" : "Enregistré dans ce navigateur";
  }

  let contenus = charger();
  sauver();

  /* ---------- Vue tableau ---------- */
  const filtres = { texte: "", canal: "", auteur: "" };

  function remplirFiltres() {
    const auteurs = [...new Set([...window.EXEMPLES.auteurs, ...contenus.map((c) => c.auteur).filter(Boolean)])].sort();
    $("#f-canal").innerHTML = '<option value="">Tous les canaux</option>' + CANAUX.map((c) => `<option>${echapper(c)}</option>`).join("");
    $("#f-auteur").innerHTML = '<option value="">Toute l\'équipe</option>' + auteurs.map((a) => `<option>${echapper(a)}</option>`).join("");
    $("#f-canal").value = filtres.canal; $("#f-auteur").value = filtres.auteur;
    $("#liste-auteurs").innerHTML = auteurs.map((a) => `<option value="${echapper(a)}">`).join("");
    $("#e-canal").innerHTML = CANAUX.map((c) => `<option>${echapper(c)}</option>`).join("");
  }

  function correspond(c) {
    if (filtres.canal && c.canal !== filtres.canal) return false;
    if (filtres.auteur && c.auteur !== filtres.auteur) return false;
    if (filtres.texte) {
      const t = filtres.texte.toLowerCase();
      return [c.titre, c.corps, c.auteur, c.canal].join(" ").toLowerCase().includes(t);
    }
    return true;
  }

  function afficherTableau() {
    const visibles = contenus.filter(correspond);
    const aujourdhui = jourISO(0);
    const enRetard = contenus.filter((c) => c.statut !== "publie" && c.echeance && c.echeance < aujourdhui).length;
    $("#resume-compteurs").textContent =
      `${contenus.length} contenus · ${contenus.filter((c) => c.statut === "relire").length} à relire · ` +
      (enRetard ? `${enRetard} en retard` : "aucun retard");

    $("#colonnes").innerHTML = STATUTS.map((s, i) => {
      const liste = visibles.filter((c) => c.statut === s.id).sort((a, b) => (a.echeance || "").localeCompare(b.echeance || ""));
      const cartes = liste.map((c) => {
        const retard = c.statut !== "publie" && c.echeance && c.echeance < aujourdhui;
        return `
        <article class="carte" draggable="true" data-id="${c.id}">
          <span class="canal">${echapper(c.canal)}</span>
          <h3><a href="#/contenu/${c.id}">${echapper(c.titre || "Sans titre")}</a></h3>
          <div class="carte-ligne">
            <span>${echapper(c.auteur || "Sans auteur")}</span>
            ${c.echeance ? `<span class="${retard ? "retard" : ""}">${retard ? "En retard · " : "Pour le "}${dateCourte(c.echeance)}</span>` : ""}
            ${c.commentaires.length ? `<span>${c.commentaires.length} commentaire${c.commentaires.length > 1 ? "s" : ""}</span>` : ""}
          </div>
          <div class="carte-pied">
            <span class="carte-ligne">${c.versions.length} version${c.versions.length > 1 ? "s" : ""}</span>
            <span class="fleches">
              <button class="btn btn-petit" type="button" data-deplacer="-1" data-id="${c.id}" ${i === 0 ? "disabled" : ""} aria-label="Reculer vers ${i > 0 ? STATUTS[i - 1].nom : ""}">‹</button>
              <button class="btn btn-petit" type="button" data-deplacer="1" data-id="${c.id}" ${i === STATUTS.length - 1 ? "disabled" : ""} aria-label="Avancer vers ${i < STATUTS.length - 1 ? STATUTS[i + 1].nom : ""}">›</button>
            </span>
          </div>
        </article>`;
      }).join("");
      return `
      <div class="colonne" data-statut="${s.id}">
        <div class="colonne-tete"><h2><span class="point" style="background:${s.couleur}"></span>${s.nom}</h2><span class="nombre">${liste.length}</span></div>
        ${cartes || '<p class="vide">Rien ici pour l\'instant.</p>'}
      </div>`;
    }).join("");
  }

  function deplacer(cid, sens) {
    const c = contenus.find((x) => x.id === cid);
    if (!c) return;
    const i = indexStatut(c.statut) + sens;
    if (i < 0 || i >= STATUTS.length) return;
    changerStatut(c, STATUTS[i].id);
  }
  function changerStatut(c, sid) {
    if (c.statut === sid) return;
    c.statut = sid; c.modifie = Date.now();
    sauver(); afficherTableau();
    toast(`« ${c.titre.slice(0, 40)} » → ${statut(sid).nom}`);
  }

  // Boutons ‹ › des cartes
  $("#colonnes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-deplacer]");
    if (b) deplacer(b.dataset.id, Number(b.dataset.deplacer));
  });
  // Glisser-déposer entre colonnes
  $("#colonnes").addEventListener("dragstart", (e) => {
    const carte = e.target.closest(".carte"); if (!carte) return;
    e.dataTransfer.setData("text/plain", carte.dataset.id); carte.classList.add("glisse");
  });
  $("#colonnes").addEventListener("dragend", (e) => { const carte = e.target.closest(".carte"); if (carte) carte.classList.remove("glisse"); });
  $("#colonnes").addEventListener("dragover", (e) => {
    const col = e.target.closest(".colonne"); if (!col) return;
    e.preventDefault();
    document.querySelectorAll(".colonne.survol").forEach((x) => x !== col && x.classList.remove("survol"));
    col.classList.add("survol");
  });
  $("#colonnes").addEventListener("dragleave", (e) => { const col = e.target.closest(".colonne"); if (col && !col.contains(e.relatedTarget)) col.classList.remove("survol"); });
  $("#colonnes").addEventListener("drop", (e) => {
    const col = e.target.closest(".colonne"); if (!col) return;
    e.preventDefault(); col.classList.remove("survol");
    const c = contenus.find((x) => x.id === e.dataTransfer.getData("text/plain"));
    if (c) changerStatut(c, col.dataset.statut);
  });

  $("#f-recherche").addEventListener("input", (e) => { filtres.texte = e.target.value.trim(); afficherTableau(); });
  $("#f-canal").addEventListener("change", (e) => { filtres.canal = e.target.value; afficherTableau(); });
  $("#f-auteur").addEventListener("change", (e) => { filtres.auteur = e.target.value; afficherTableau(); });
  $("#btn-reinit-filtres").addEventListener("click", () => {
    filtres.texte = filtres.canal = filtres.auteur = "";
    $("#f-recherche").value = ""; $("#f-canal").value = ""; $("#f-auteur").value = "";
    afficherTableau();
  });
  $("#btn-exemples").addEventListener("click", () => {
    if (!confirm("Remplacer tous les contenus de ce navigateur par les exemples ?")) return;
    contenus = contenusExemples(); sauver(); remplirFiltres(); afficherTableau(); toast("Exemples remis en place");
  });
  $("#btn-nouveau").addEventListener("click", () => {
    const c = {
      id: id(), titre: "Nouveau contenu", corps: "", auteur: "", canal: CANAUX[0], statut: "brouillon",
      echeance: jourISO(7), modifie: Date.now(), commentaires: [],
      versions: [{ date: Date.now(), titre: "Nouveau contenu", corps: "", auteur: "", note: "Création" }]
    };
    contenus.unshift(c); sauver();
    location.hash = "#/contenu/" + c.id;
  });

  /* ---------- Markdown (petit convertisseur, texte échappé d'abord) ---------- */
  function markdown(src) {
    const lignes = echapper(src).split("\n");
    let html = "", liste = false;
    const enLigne = (t) => t
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    for (const l of lignes) {
      const titre = l.match(/^(#{1,3})\s+(.*)$/);
      const puce = l.match(/^\s*[-*]\s+(.*)$/);
      if (puce) { if (!liste) { html += "<ul>"; liste = true; } html += `<li>${enLigne(puce[1])}</li>`; continue; }
      if (liste) { html += "</ul>"; liste = false; }
      if (titre) html += `<h${titre[1].length}>${enLigne(titre[2])}</h${titre[1].length}>`;
      else if (l.trim()) html += `<p>${enLigne(l)}</p>`;
    }
    if (liste) html += "</ul>";
    return html || '<p class="vide">Le texte est vide.</p>';
  }

  /* ---------- Vue éditeur ---------- */
  let courant = null;

  function ouvrir(cid) {
    courant = contenus.find((c) => c.id === cid);
    if (!courant) { location.hash = "#/"; return; }
    $("#e-titre").value = courant.titre;
    $("#e-auteur").value = courant.auteur;
    $("#e-canal").value = courant.canal;
    $("#e-echeance").value = courant.echeance || "";
    $("#e-corps").value = courant.corps;
    $("#e-note").value = "";
    $("#e-etat").textContent = "";
    $("#com-auteur").value = courant.auteur || "";
    montrerOnglet("ecrire");
    fermerClaude();
    afficherStatut(); afficherCommentaires(); afficherVersions();
    document.title = `${courant.titre} — Média Sahel`;
  }

  function afficherStatut() {
    const s = statut(courant.statut), i = indexStatut(courant.statut);
    const p = $("#e-pastille"); p.textContent = s.nom; p.style.background = s.couleur;
    $("#e-reculer").disabled = i === 0;
    $("#e-avancer").disabled = i === STATUTS.length - 1;
    $("#e-avancer").textContent = i < STATUTS.length - 1 ? `Passer à « ${STATUTS[i + 1].nom} » ›` : "Publié";
    $("#e-reculer").textContent = i > 0 ? `‹ Revenir à « ${STATUTS[i - 1].nom} »` : "‹ Étape précédente";
  }
  $("#e-avancer").addEventListener("click", () => { const i = indexStatut(courant.statut); if (i < STATUTS.length - 1) { courant.statut = STATUTS[i + 1].id; sauver(); afficherStatut(); toast("Statut : " + statut(courant.statut).nom); } });
  $("#e-reculer").addEventListener("click", () => { const i = indexStatut(courant.statut); if (i > 0) { courant.statut = STATUTS[i - 1].id; sauver(); afficherStatut(); toast("Statut : " + statut(courant.statut).nom); } });

  // Les champs simples sont enregistrés tout de suite ; le titre et le texte créent une version au clic.
  $("#e-auteur").addEventListener("change", (e) => { courant.auteur = e.target.value.trim(); sauver(); });
  $("#e-canal").addEventListener("change", (e) => { courant.canal = e.target.value; sauver(); });
  $("#e-echeance").addEventListener("change", (e) => { courant.echeance = e.target.value; sauver(); });
  const marquerModifie = () => { $("#e-etat").textContent = "Modifications non enregistrées"; $("#e-etat").style.color = "var(--relire)"; };
  $("#e-titre").addEventListener("input", marquerModifie);
  $("#e-corps").addEventListener("input", marquerModifie);

  function montrerOnglet(nom) {
    const apercu = nom === "apercu";
    $("#o-ecrire").classList.toggle("actif", !apercu); $("#o-ecrire").setAttribute("aria-selected", String(!apercu));
    $("#o-apercu").classList.toggle("actif", apercu); $("#o-apercu").setAttribute("aria-selected", String(apercu));
    $("#e-corps").hidden = apercu; $("#e-apercu").hidden = !apercu;
    if (apercu) $("#e-apercu").innerHTML = markdown($("#e-corps").value);
  }
  $("#o-ecrire").addEventListener("click", () => montrerOnglet("ecrire"));
  $("#o-apercu").addEventListener("click", () => montrerOnglet("apercu"));

  function enregistrerVersion(note) {
    const titre = $("#e-titre").value.trim() || "Sans titre";
    const corps = $("#e-corps").value;
    const derniere = courant.versions[0];
    if (derniere && derniere.titre === titre && derniere.corps === corps) {
      $("#e-etat").textContent = "Rien n'a changé depuis la dernière version"; $("#e-etat").style.color = "var(--encre-douce)";
      return false;
    }
    courant.titre = titre; courant.corps = corps; courant.modifie = Date.now();
    courant.versions.unshift({ date: Date.now(), titre, corps, auteur: courant.auteur, note: note || "Modification" });
    courant.versions = courant.versions.slice(0, MAX_VERSIONS);
    sauver(); afficherVersions();
    $("#e-etat").textContent = "Version enregistrée à " + new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    $("#e-etat").style.color = "var(--olive)";
    document.title = `${courant.titre} — Média Sahel`;
    return true;
  }
  $("#e-enregistrer").addEventListener("click", () => { if (enregistrerVersion($("#e-note").value.trim())) $("#e-note").value = ""; });

  function afficherVersions() {
    $("#n-versions").textContent = courant.versions.length;
    $("#liste-versions").innerHTML = courant.versions.map((v, i) => `
      <li>
        <div class="v-info">
          <div class="v-note">${echapper(v.note)}${i === 0 ? " · <strong>actuelle</strong>" : ""}</div>
          <div class="quand">${quand(v.date)}${v.auteur ? " · " + echapper(v.auteur) : ""} · ${v.corps.split(/\s+/).filter(Boolean).length} mots</div>
        </div>
        ${i === 0 ? "" : `<button class="btn btn-petit" type="button" data-restaurer="${i}">Restaurer</button>`}
      </li>`).join("");
  }
  $("#liste-versions").addEventListener("click", (e) => {
    const b = e.target.closest("[data-restaurer]"); if (!b) return;
    const v = courant.versions[Number(b.dataset.restaurer)];
    if (!confirm(`Restaurer la version du ${quand(v.date)} ? La version actuelle reste dans l'historique.`)) return;
    $("#e-titre").value = v.titre; $("#e-corps").value = v.corps;
    enregistrerVersion("Restauration de la version du " + quand(v.date));
    montrerOnglet("ecrire"); toast("Version restaurée");
  });

  function afficherCommentaires() {
    $("#n-commentaires").textContent = courant.commentaires.length || "";
    $("#fil-commentaires").innerHTML = courant.commentaires.length
      ? courant.commentaires.map((m) => `<li><span class="qui">${echapper(m.auteur)}</span> <span class="quand">${quand(m.date)}</span><p>${echapper(m.texte)}</p></li>`).join("")
      : '<li class="vide">Aucun commentaire.</li>';
  }
  $("#form-commentaire").addEventListener("submit", (e) => {
    e.preventDefault();
    const auteur = $("#com-auteur").value.trim(), texte = $("#com-texte").value.trim();
    if (!auteur || !texte) return;
    courant.commentaires.push({ id: id(), auteur, texte, date: Date.now() });
    sauver(); afficherCommentaires(); $("#com-texte").value = "";
  });

  $("#e-supprimer").addEventListener("click", () => {
    if (!confirm(`Supprimer « ${courant.titre} » et tout son historique ?`)) return;
    contenus = contenus.filter((c) => c !== courant); sauver();
    location.hash = "#/"; toast("Contenu supprimé");
  });

  /* ---------- Panneau Claude ---------- */
  const NOMS_ACTIONS = { "plus-court": "Plus court", "plus-clair": "Plus clair", "ton-marque": "Ton de la marque", corriger: "Corriger", titres: "5 titres", resume: "Résumé" };
  let propositionTexte = null;
  let apiAbsente = false; // devient vrai si /api/claude n'existe pas (aperçu statique) : on ne réessaie plus

  function fermerClaude() { $("#c-resultat").hidden = true; propositionTexte = null; }
  $("#c-fermer").addEventListener("click", fermerClaude);

  async function appelerClaude(action, texte, titre) {
    // Fichier ouvert directement, ou /api déjà absente : pas de serveur, on reste en démonstration.
    if (location.protocol === "file:" || apiAbsente) return demoLocale(action, texte, titre);
    const entetes = { "content-type": "application/json" };
    let code = null;
    try { code = localStorage.getItem("mediasahel.code"); } catch (e) {}
    if (code) entetes["x-code-acces"] = code;
    let rep;
    try {
      rep = await fetch("api/claude", { method: "POST", headers: entetes, body: JSON.stringify({ action, texte, titre }) });
    } catch (e) {
      apiAbsente = true; return demoLocale(action, texte, titre); // serveur injoignable
    }
    const type = rep.headers.get("content-type") || "";
    if (!type.includes("application/json")) { apiAbsente = true; return demoLocale(action, texte, titre); } // aperçu statique
    const donnees = await rep.json();
    if (rep.status === 401 && donnees.error && donnees.error.type === "code_requis") {
      const saisi = prompt("Code d'accès de l'équipe :");
      if (!saisi) throw new Error("Code d'accès nécessaire.");
      try { localStorage.setItem("mediasahel.code", saisi); } catch (e) {}
      return appelerClaude(action, texte, titre);
    }
    if (!rep.ok) throw new Error((donnees.error && donnees.error.message) || "Erreur " + rep.status);
    return donnees;
  }

  // Démonstration sans serveur : imite la réponse de /api/claude, marquée demo:true.
  function demoLocale(action, texte, titre) {
    const phrases = texte.replace(/[#*]/g, "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    const sujet = (titre || phrases[0] || "notre sujet").replace(/[:.]$/, "");
    let resultat = "";
    if (action === "titres") {
      const titres = [sujet, `Ce qu'il faut savoir : ${sujet.toLowerCase()}`, `${sujet} — en 3 minutes`, `Pourquoi on en parle : ${sujet.toLowerCase()}`, `${sujet}, vu du terrain`];
      return { titres, resultat: titres.join("\n"), demo: true, local: true };
    }
    if (action === "resume") resultat = (phrases.slice(0, 2).join(" ") || "Texte vide.") + " (résumé de démonstration)";
    else if (action === "plus-court") resultat = phrases.slice(0, Math.max(1, Math.ceil(phrases.length / 2))).join(" ");
    else if (action === "corriger") resultat = texte.replace(/ a vérifier/g, " à vérifier").replace(/\s+,/g, ",").replace(/ {2,}/g, " ");
    else if (action === "ton-marque") resultat = "Chez Média Sahel, on va droit au fait.\n\n" + phrases.slice(0, 4).join(" ");
    else resultat = phrases.map((p) => p.length > 140 ? p.slice(0, 137) + "…" : p).join("\n\n");
    return { resultat, demo: true, local: true };
  }

  document.querySelector(".boutons-claude").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-action]"); if (!b) return;
    const action = b.dataset.action;
    const texte = $("#e-corps").value, titre = $("#e-titre").value;
    if (!texte.trim() && action !== "titres") { toast("Écrivez d'abord un texte."); return; }
    document.querySelectorAll(".boutons-claude .btn").forEach((x) => { x.disabled = true; });
    b.classList.add("en-cours"); b.textContent = "Claude écrit…";
    try {
      const r = await appelerClaude(action, texte, titre);
      montrerResultat(action, r);
    } catch (err) {
      toast(err.message);
    } finally {
      document.querySelectorAll(".boutons-claude .btn").forEach((x) => { x.disabled = false; });
      b.classList.remove("en-cours"); b.textContent = NOMS_ACTIONS[action].replace("5 titres", "Titre ×5");
    }
  });

  function montrerResultat(action, r) {
    $("#c-resultat").hidden = false;
    $("#c-source").textContent = NOMS_ACTIONS[action] + (r.demo ? (r.local ? " · démonstration (sans serveur)" : " · démonstration (pas de clé API)") : " · Claude");
    if (action === "titres") {
      const titres = r.titres || String(r.resultat).split("\n").filter(Boolean);
      $("#c-texte").innerHTML = "<ol>" + titres.map((t) => `<li><button type="button" data-titre="${echapper(t)}">${echapper(t)}</button></li>`).join("") + "</ol>";
      propositionTexte = null;
      $("#c-remplacer").hidden = true;
    } else {
      $("#c-texte").textContent = r.resultat;
      propositionTexte = action === "resume" ? null : r.resultat;
      $("#c-remplacer").hidden = action === "resume";
    }
    $("#c-copier").dataset.texte = r.resultat;
  }
  $("#c-texte").addEventListener("click", (e) => {
    const b = e.target.closest("[data-titre]"); if (!b) return;
    $("#e-titre").value = b.dataset.titre; marquerModifie(); toast("Titre appliqué — enregistrez une version pour le garder");
  });
  $("#c-remplacer").addEventListener("click", () => {
    if (propositionTexte == null) return;
    $("#e-corps").value = propositionTexte;
    enregistrerVersion("Réécriture par Claude");
    montrerOnglet("ecrire"); fermerClaude(); toast("Texte remplacé. L'ancien est dans les versions.");
  });
  $("#c-copier").addEventListener("click", async (e) => {
    try { await navigator.clipboard.writeText(e.currentTarget.dataset.texte || ""); toast("Copié"); }
    catch (err) { toast("Copie impossible ici : sélectionnez le texte à la main."); }
  });

  /* ---------- Navigation (#/ et #/contenu/<id>) ---------- */
  function router() {
    const m = location.hash.match(/^#\/contenu\/(.+)$/);
    if (m) {
      $("#vue-tableau").hidden = true; $("#vue-editeur").hidden = false;
      ouvrir(m[1]); window.scrollTo(0, 0);
    } else {
      courant = null;
      $("#vue-editeur").hidden = true; $("#vue-tableau").hidden = false;
      document.title = "Rédaction — Média Sahel";
      remplirFiltres(); afficherTableau();
    }
  }
  window.addEventListener("hashchange", router);
  remplirFiltres();
  router();
})();
