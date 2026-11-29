// Teste api/claude.js sans clé (mode démo), avec un faux req/res. Lancer : node tests/tester-api.mjs
import handler from "../api/claude.js";

delete process.env.ANTHROPIC_API_KEY;
delete process.env.APP_ACCESS_CODE;

function fauxRes() {
  return {
    statut: 200, corps: null, entetes: {},
    status(c) { this.statut = c; return this; },
    json(o) { this.corps = o; return this; },
    setHeader(k, v) { this.entetes[k] = v; }
  };
}
async function appel(methode, body, headers = {}) {
  const res = fauxRes();
  await handler({ method: methode, body, headers }, res);
  return res;
}

let echecs = 0;
function verifier(nom, ok, detail) {
  console.log((ok ? "OK   " : "ÉCHEC") + " " + nom + (ok ? "" : " → " + JSON.stringify(detail)));
  if (!ok) echecs++;
}

const texte = "Dans la région, plusieurs coopératives testent un code QR. Le client voit qui a récolté. Il reste a vérifier les chiffres.";
for (const action of ["plus-court", "plus-clair", "ton-marque", "corriger", "resume"]) {
  const r = await appel("POST", { action, texte, titre: "Coopératives" });
  verifier(`démo ${action}`, r.statut === 200 && r.corps.demo === true && typeof r.corps.resultat === "string" && r.corps.resultat.length > 0, r.corps);
}
const t = await appel("POST", JSON.stringify({ action: "titres", texte, titre: "Coopératives" }));
verifier("démo titres (corps en texte JSON)", t.statut === 200 && Array.isArray(t.corps.titres) && t.corps.titres.length === 5, t.corps);
const c = await appel("POST", { action: "corriger", texte, titre: "" });
verifier("corriger remplace « a vérifier »", c.corps.resultat.includes("à vérifier"), c.corps);

const e1 = await appel("GET", null);
verifier("GET refusé en 405", e1.statut === 405 && e1.corps.error.type === "methode_refusee", e1.corps);
const e2 = await appel("POST", { action: "inventee", texte });
verifier("action inconnue en 400", e2.statut === 400 && e2.corps.error.type === "action_inconnue", e2.corps);
const e3 = await appel("POST", { action: "resume", texte: "   " });
verifier("texte vide en 400", e3.statut === 400, e3.corps);
const e4 = await appel("POST", { action: "resume", texte: "x".repeat(20001) });
verifier("texte trop long en 413", e4.statut === 413, e4.corps);

process.env.APP_ACCESS_CODE = "essai";
const e5 = await appel("POST", { action: "resume", texte });
verifier("code d'accès exigé en 401", e5.statut === 401 && e5.corps.error.type === "code_requis", e5.corps);
const e6 = await appel("POST", { action: "resume", texte }, { "x-code-acces": "essai" });
verifier("bon code d'accès accepté", e6.statut === 200, e6.corps);
delete process.env.APP_ACCESS_CODE;

console.log(echecs ? `\n${echecs} échec(s)` : "\nTout est bon.");
process.exit(echecs ? 1 : 0);
