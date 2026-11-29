// Ouvre index.html dans un navigateur sans fenêtre, à 1440 et 375 px, clique les boutons principaux,
// prend des captures dans tests/captures/ et signale toute erreur console.
// Lancer : node tests/tester-interface.mjs   (nécessite Playwright ; sinon, utilisez l'aperçu de Claude Code)
// Variables facultatives : PLAYWRIGHT_MODULE (chemin du module), CHROMIUM_PATH (navigateur).
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, "..");
let pw;
try { pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(path.join(process.env.PLAYWRIGHT_MODULE, "index.mjs")).href : "playwright"); }
catch { console.log("Playwright n'est pas installé : testez avec l'aperçu de Claude Code."); process.exit(0); }
const chromium = pw.chromium || pw.default.chromium;

const captures = path.join(ici, "captures");
fs.mkdirSync(captures, { recursive: true });
const navigateur = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
// URL_BASE=http://localhost:8000/ pour tester derrière un serveur ; sinon le fichier est ouvert directement.
const url = process.env.URL_BASE || pathToFileURL(path.join(racine, "index.html")).href;
let echecs = 0;
const verifier = (nom, ok) => { console.log((ok ? "OK   " : "ÉCHEC") + " " + nom); if (!ok) echecs++; };

for (const largeur of [1440, 375]) {
  const page = await navigateur.newPage({ viewport: { width: largeur, height: largeur === 375 ? 812 : 900 } });
  page.on("dialog", (d) => d.accept());
  const erreurs = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // Derrière un serveur statique (sans /api), le navigateur note UNE fois l'appel raté à /api/claude : attendu.
    if (process.env.URL_BASE && m.text().startsWith("Failed to load resource")) { console.log("info : /api absente, démonstration locale"); return; }
    erreurs.push(m.text());
  });
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto(url);
  await page.waitForSelector(".carte");
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(captures, `tableau-${largeur}.png`), fullPage: true });

  verifier(`[${largeur}] 8 contenus affichés`, (await page.locator(".carte").count()) === 8);
  const debord = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  verifier(`[${largeur}] pas de défilement horizontal`, !debord);

  // Avancer le premier contenu « À relire »
  const avant = await page.locator('[data-statut="valide"] .carte').count();
  await page.locator('[data-statut="relire"] [data-deplacer="1"]').first().click();
  verifier(`[${largeur}] bouton › déplace un contenu`, (await page.locator('[data-statut="valide"] .carte').count()) === avant + 1);

  // Recherche
  await page.fill("#f-recherche", "argan");
  verifier(`[${largeur}] recherche filtre`, (await page.locator(".carte").count()) === 2);
  await page.click("#btn-reinit-filtres");

  // Éditeur
  await page.locator(".carte h3 a").first().click();
  await page.waitForSelector("#vue-editeur:not([hidden])");
  await page.fill("#e-corps", "Premier jet. Une deuxième phrase. Une troisième phrase pour tester.");
  await page.click("#e-enregistrer");
  verifier(`[${largeur}] version enregistrée`, (await page.locator("#liste-versions li").count()) === 2);
  await page.click("#o-apercu");
  verifier(`[${largeur}] aperçu Markdown`, (await page.locator("#e-apercu p").count()) >= 1);
  await page.click("#o-ecrire");
  await page.fill("#com-texte", "Remarque de test");
  await page.click("#form-commentaire button");
  verifier(`[${largeur}] commentaire ajouté`, (await page.locator("#fil-commentaires li .qui").count()) >= 1);
  await page.click('[data-action="plus-court"]');
  await page.waitForSelector("#c-resultat:not([hidden])");
  verifier(`[${largeur}] Claude (démo) répond`, (await page.textContent("#c-source")).includes("démonstration"));
  await page.click("#c-remplacer");
  verifier(`[${largeur}] remplacer crée une version`, (await page.locator("#liste-versions li").count()) === 3);
  await page.click('[data-action="titres"]');
  await page.waitForSelector("#c-texte li button");
  verifier(`[${largeur}] 5 titres proposés`, (await page.locator("#c-texte li button").count()) === 5);
  await page.locator("#c-texte li button").nth(2).click();
  await page.click('[data-restaurer="1"]');
  verifier(`[${largeur}] restaurer ajoute une version`, (await page.locator("#liste-versions li").count()) === 4);
  await page.screenshot({ path: path.join(captures, `editeur-${largeur}.png`), fullPage: true });

  // Persistance après rechargement
  await page.reload();
  await page.waitForSelector("#vue-editeur:not([hidden])");
  verifier(`[${largeur}] versions gardées après rechargement`, (await page.locator("#liste-versions li").count()) === 4);
  verifier(`[${largeur}] zéro erreur console`, erreurs.length === 0);
  if (erreurs.length) console.log(erreurs);
  await page.close();
}
await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s)` : "\nTout est bon. Captures dans tests/captures/");
process.exit(echecs ? 1 : 0);
