// Fonction Vercel : POST /api/claude — réécrit, corrige, propose des titres ou résume un texte.
// Entrée JSON : { action, texte, titre }
//   action ∈ plus-court | plus-clair | ton-marque | corriger | titres | resume
// Sortie : { resultat, titres?, demo, usage? }  — erreurs : HTTP 4xx/5xx { error: { type, message } }
// Sans ANTHROPIC_API_KEY : réponse 200 de démonstration avec demo:true (l'interface marche sans clé).
// Si APP_ACCESS_CODE est défini sur Vercel, l'en-tête x-code-acces doit le contenir
// (sinon n'importe qui connaissant l'adresse pourrait dépenser vos crédits).

// Le ton de la marque : à réécrire avec vos propres règles (voir .claude/skills/ton-de-marque).
const TON_DE_LA_MARQUE = `Média Sahel (rédaction fictive) écrit pour des lecteurs pressés mais curieux.
- Phrases courtes. Un fait par phrase. Des chiffres quand on en a.
- Vouvoiement, ton chaleureux et direct, jamais familier.
- Pas de superlatifs invérifiables (« le meilleur », « unique », « révolutionnaire »).
- Pas de jargon : on explique avec un exemple concret.
- On termine par une information utile ou une question au lecteur, jamais par un slogan.`;

const CONSIGNES = {
  "plus-court": "Réécris ce texte en le raccourcissant d'environ moitié. Garde les faits, les chiffres et la structure Markdown.",
  "plus-clair": "Réécris ce texte pour qu'il soit plus clair : phrases courtes, mots simples, une idée par paragraphe. Garde les faits et le Markdown.",
  "ton-marque": "Réécris ce texte dans le ton de la marque décrit ci-dessus. Garde les faits et le Markdown.",
  corriger: "Corrige uniquement l'orthographe, la grammaire, la ponctuation et la typographie française (espaces, guillemets « »). Ne change ni le sens, ni le style, ni la structure.",
  titres: "Propose 5 titres différents pour ce contenu (informatif, question, chiffre, bénéfice lecteur, court). Réponds avec les 5 titres seulement, un par ligne, sans numéro ni guillemets.",
  resume: "Résume ce texte en 2 ou 3 phrases, pour un chapeau d'article ou une newsletter."
};

const MAX_CARACTERES = 20000;

function erreur(res, status, type, message) {
  return res.status(status).json({ error: { type, message } });
}

function demo(action, texte, titre) {
  const phrases = String(texte).replace(/[#*]/g, "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const sujet = (titre || phrases[0] || "notre sujet").replace(/[:.]$/, "");
  if (action === "titres") {
    const titres = [sujet, `Ce qu'il faut savoir : ${sujet.toLowerCase()}`, `${sujet} — en 3 minutes`, `Pourquoi on en parle : ${sujet.toLowerCase()}`, `${sujet}, vu du terrain`];
    return { titres, resultat: titres.join("\n") };
  }
  const textes = {
    "plus-court": phrases.slice(0, Math.max(1, Math.ceil(phrases.length / 2))).join(" "),
    "plus-clair": phrases.join("\n\n"),
    "ton-marque": "Chez Média Sahel, on va droit au fait.\n\n" + phrases.slice(0, 4).join(" "),
    corriger: String(texte).replace(/ a vérifier/g, " à vérifier").replace(/ {2,}/g, " "),
    resume: (phrases.slice(0, 2).join(" ") || "Texte vide.") + " (résumé de démonstration)"
  };
  return { resultat: textes[action] };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return erreur(res, 405, "methode_refusee", "Utilisez POST.");
  }
  const codeAttendu = process.env.APP_ACCESS_CODE;
  if (codeAttendu && req.headers["x-code-acces"] !== codeAttendu) {
    return erreur(res, 401, "code_requis", "Code d'accès manquant ou incorrect.");
  }

  // Sur Vercel, req.body est déjà du JSON décodé ; il lève une erreur si le JSON est mal formé
  // (vérifié dans la doc Vercel « Node.js runtime », 29 nov. 2026).
  let corps;
  try { corps = req.body; } catch { return erreur(res, 400, "json_invalide", "Le corps de la requête n'est pas du JSON valide."); }
  if (typeof corps === "string") { try { corps = JSON.parse(corps); } catch { corps = null; } }
  const { action, texte = "", titre = "" } = corps || {};
  if (!CONSIGNES[action]) return erreur(res, 400, "action_inconnue", "Action inconnue : " + String(action));
  if (typeof texte !== "string" || typeof titre !== "string") return erreur(res, 400, "format", "texte et titre doivent être du texte.");
  if (!texte.trim() && action !== "titres") return erreur(res, 400, "texte_vide", "Le texte est vide.");
  if (texte.length > MAX_CARACTERES) return erreur(res, 413, "trop_long", `Texte trop long (plus de ${MAX_CARACTERES} caractères).`);

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(200).json({ ...demo(action, texte, titre), demo: true });
  }

  const system = `Tu es secrétaire de rédaction pour Média Sahel. Tu réponds en français.
Ton de la marque :
${TON_DE_LA_MARQUE}

Réponds uniquement avec le résultat demandé, sans phrase d'introduction ni commentaire.`;

  let reponse;
  try {
    reponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
        max_tokens: 4000,
        system,
        messages: [{ role: "user", content: `${CONSIGNES[action]}\n\nTitre : ${titre || "(sans titre)"}\n\nTexte :\n${texte}` }]
      })
    });
  } catch (e) {
    return erreur(res, 502, "reseau", "Impossible de joindre l'API Claude.");
  }

  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    const message = (donnees && donnees.error && donnees.error.message) || `Erreur ${reponse.status}`;
    return erreur(res, reponse.status >= 500 ? 502 : reponse.status, (donnees && donnees.error && donnees.error.type) || "api_claude", message);
  }
  if (donnees.stop_reason === "refusal") {
    return erreur(res, 422, "refus", "Claude a refusé de traiter ce texte.");
  }
  // La réponse peut contenir d'autres blocs (réflexion) : on ne garde que le texte.
  const resultat = (donnees.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  const sortie = { resultat, demo: false, usage: donnees.usage };
  if (action === "titres") {
    sortie.titres = resultat.split("\n").map((l) => l.replace(/^\s*(\d+[.)]|[-*])\s*/, "").replace(/^["«]\s*|\s*["»]$/g, "").trim()).filter(Boolean).slice(0, 5);
  }
  return res.status(200).json(sortie);
}
