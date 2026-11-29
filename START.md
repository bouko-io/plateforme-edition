# Les demandes à coller dans Claude Code

Collez-les une par une, dans l'ordre. Attendez que Claude ait fini et regardez le résultat avant de passer à la suivante.

---

## 1. Voir la plateforme

```
Ouvre index.html dans l'aperçu et fais-moi la visite en 5 phrases simples : le tableau, l'éditeur,
les commentaires, les versions et le panneau Claude. Déplace un contenu de « À relire » à « Validé »
pour me montrer que ça marche.
```

**C'est fait quand** vous voyez le tableau à quatre colonnes avec les 8 contenus de Média Sahel, et qu'un contenu a changé de colonne.

---

## 2. L'adapter à votre équipe

```
Adapte la plateforme à mon équipe : notre organisation s'appelle [NOM], nos canaux sont [LISTE],
les personnes de l'équipe sont [PRÉNOMS]. Remplace les 8 contenus d'exemple par 6 contenus
plausibles de notre métier ([VOTRE MÉTIER]), fictifs. Change les couleurs pour [COULEUR DE LA MARQUE].
Montre-moi le résultat dans l'aperçu, puis propose-moi un commit.
```

**C'est fait quand** le tableau montre votre nom, vos canaux et vos contenus, et que le bouton « Remettre les exemples » remet bien les vôtres.

---

## 3. Le ton de votre marque

```
Utilise le skill ton-de-marque : pose-moi les questions, puis écris notre ton de marque dans
api/claude.js (TON_DE_LA_MARQUE). Ensuite, utilise le sous-agent relecteur sur le contenu
« [TITRE D'UN CONTENU] » et montre-moi ce qu'il corrigerait.
```

**C'est fait quand** `TON_DE_LA_MARQUE` décrit votre marque en 5 à 8 règles, et que le relecteur vous a rendu sa liste de remarques (style, faits, fautes).

---

## 4. Mettre en ligne avec la vraie IA

```
Je veux mettre la plateforme en ligne sur Vercel avec Claude activé. Explique-moi étape par étape,
une à la fois : relier le dépôt GitHub à Vercel, ajouter ANTHROPIC_API_KEY et APP_ACCESS_CODE dans
les variables d'environnement de Vercel (je les tape moi-même, ne me demande jamais la clé ici),
puis vérifier que le bouton « Plus court » ne dit plus « démonstration ».
```

**C'est fait quand** l'adresse Vercel s'ouvre, demande le code d'accès au premier clic sur Claude, et que le résultat est marqué « Claude » et non « démonstration ».

---

## 5. Ajouter une fonction (avec l'architecte et le testeur)

```
Utilise le sous-agent architecte pour planifier cette fonction : [EXEMPLE : « une vue calendrier
des échéances » ou « exporter un contenu validé en fichier Markdown »]. Montre-moi son plan,
attends mon accord, puis construis-la. Ensuite utilise le sous-agent testeur et corrige ce qu'il trouve.
```

**C'est fait quand** la nouvelle fonction marche dans l'aperçu et que le rapport du testeur ne contient plus de bouton qui « ne fait rien ».

---

## 6. Plus tard : brancher Supabase (contenus partagés par toute l'équipe)

```
Je veux que toute l'équipe partage les mêmes contenus. Relis supabase/schema.sql et explique-moi
en 5 phrases ce qu'il crée et qui peut voir quoi. Puis guide-moi pour : créer un projet Supabase,
coller le SQL dans l'éditeur SQL (je l'exécute moi-même), activer la connexion par e-mail, et
remplacer le stockage du navigateur par Supabase dans app.js, en gardant localStorage si on n'est
pas connecté. Utilise seulement la clé publique (anon) dans le navigateur.
```

**C'est fait quand** deux personnes connectées voient les mêmes contenus, et qu'une personne hors de l'équipe n'en voit aucun.
