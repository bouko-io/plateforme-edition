# Consignes pour Claude Code — plateforme d'édition

## La personne avec qui tu travailles

- Elle **ne sait pas coder**. Avant chaque étape, explique ce que tu vas faire **en une phrase simple**, sans jargon.
- Après chaque changement visible, **montre le résultat dans l'aperçu** (ouvre `index.html`) et dis où regarder.
- Quand quelque chose marche, **propose un commit** avec un message clair en français
  (exemple : « Tableau : ajoute le canal Podcast »). Ne pousse pas sans son accord.
- **Ne mets jamais de clé dans le code**, ni dans un fichier suivi par Git, ni dans la conversation.
  Les clés vont dans les variables d'environnement de Vercel. Si elle colle une clé dans le chat,
  dis-lui de la révoquer et de la remettre directement dans Vercel.
- Tout en **français** : l'interface, tes explications, les commentaires du code.
- Une chose à la fois. Si une demande est grosse, découpe-la et demande quoi faire d'abord.

## Le projet

Plateforme d'édition pour l'équipe d'une organisation fictive, « Média Sahel ».
HTML + CSS + JavaScript simples, **sans framework, sans build, sans `npm install`**.

| Fichier | Rôle |
|---|---|
| `index.html` | Les deux vues : tableau (`#vue-tableau`) et éditeur (`#vue-editeur`) |
| `app.js` | Toute la logique : stockage, tableau, glisser-déposer, éditeur, versions, commentaires, panneau Claude |
| `styles.css` | Le design. Les couleurs sont dans `:root` |
| `data/exemples.js` | Statuts, canaux, auteurs, contenus d'exemple (tout est fictif) |
| `api/claude.js` | Fonction Vercel (Node 20) : appelle l'API Claude ; mode démo sans clé |
| `supabase/schema.sql` | Schéma pour plus tard, non branché |
| `.claude/agents/` | Sous-agents : `relecteur`, `architecte`, `testeur` |

### Comment les données circulent

- Les contenus sont un tableau d'objets `{ id, titre, corps, auteur, canal, statut, echeance, commentaires[], versions[] }`
  enregistré dans `localStorage` sous la clé `mediasahel.redaction.v1`. Si tu changes la forme des données,
  change aussi le nom de la clé (`v2`) pour ne pas casser les navigateurs qui ont l'ancienne.
- Chaque clic sur « Enregistrer une version » ajoute une version en tête de `versions` (30 au maximum).
  Restaurer = recopier une ancienne version puis enregistrer une **nouvelle** version : on ne perd jamais rien.
- Le panneau Claude appelle `POST api/claude` avec `{ action, texte, titre }`. Si la fonction n'est pas
  joignable (fichier ouvert directement, aperçu sans serveur), `app.js` fabrique une réponse de démonstration
  (`demoLocale`). Une fois en ligne sur Vercel sans clé, la fonction répond aussi en démonstration (`demo: true`).

## Commandes

- Voir la plateforme : ouvrir `index.html` dans l'aperçu (aucun serveur nécessaire).
- Tester la fonction Claude sans clé : `node tests/tester-api.mjs`
- Tester l'interface (si Playwright est disponible) : `node tests/tester-interface.mjs`
- Mettre en ligne : relier le dépôt à Vercel (aucune configuration ; `api/*.js` devient une fonction).

## Règles

- **Appels à Claude** : uniquement depuis `api/*.js`, avec `fetch('https://api.anthropic.com/v1/messages')`,
  en-têtes `x-api-key: process.env.ANTHROPIC_API_KEY`, `anthropic-version: 2023-06-01`,
  modèle `process.env.CLAUDE_MODEL || 'claude-sonnet-5-5'`. Vérifier `res.ok` ; erreurs renvoyées
  en `{ error: { type, message } }` avec un code HTTP 4xx/5xx. Sans clé : 200 avec `demo: true`.
- **Jamais de clé dans le navigateur.** Pour Supabase, seule la clé publique `anon` peut aller dans le navigateur,
  et seulement une fois que les règles RLS de `supabase/schema.sql` sont en place.
- **Supabase** : ne lance jamais de SQL toi-même. Montre le SQL, explique-le, et c'est la personne qui l'exécute.
  Chaque nouvelle table : `enable row level security` + au moins une règle.
- **Données** : uniquement des exemples fictifs. Si la personne colle de vrais textes clients, rappelle-lui
  qu'ils restent dans son navigateur tant que Supabase n'est pas branché, et qu'ils partent chez Claude quand
  elle clique sur un bouton du panneau.
- **Texte affiché** : toujours passer par `echapper()` avant d'insérer du texte dans le HTML.
- **Design** : sobre, palette chaude, deux polices (Fraunces pour les titres, Source Sans 3 pour le texte).
  Pas de dégradé violet-bleu, pas d'émojis en icônes. Vérifier à 375 px de large.
- Après chaque fonction ajoutée : propose d'utiliser le sous-agent `testeur`.
