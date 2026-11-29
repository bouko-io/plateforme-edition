# Plateforme d'édition — Média Sahel

1. Créez votre dépôt depuis ce kit (bouton « Use this template » sur GitHub), puis ouvrez-le dans Claude Code.
2. Collez la demande n° 1 de `START.md` : Claude ouvre la plateforme dans l'aperçu.
3. Déplacez un contenu, ouvrez-le, essayez le panneau Claude (il marche en démonstration, sans clé).
4. Suivez les demandes 2 à 6 de `START.md` pour l'adapter à votre équipe et la mettre en ligne.
5. Pour aller plus loin : « Utilise le sous-agent architecte pour… ».

## Ce qu'il y a dans le dossier

| Fichier | À quoi il sert |
|---|---|
| `index.html`, `styles.css`, `app.js` | La plateforme : tableau Brouillon › À relire › Validé › Publié, éditeur, commentaires, versions, panneau Claude |
| `data/exemples.js` | Les 8 contenus d'exemple, les canaux et les auteurs (tout est fictif) |
| `api/claude.js` | La fonction en ligne qui appelle Claude (réécrire, corriger, titres, résumé). Sans clé : mode démonstration |
| `supabase/schema.sql` | Pour plus tard : la base partagée de l'équipe, avec la sécurité par équipe (RLS) |
| `.claude/agents/` | Trois sous-agents qui vous aident à construire : `relecteur`, `architecte`, `testeur` |
| `.claude/skills/ton-de-marque/` | Comment décrire le ton de votre marque pour que Claude l'applique |
| `CLAUDE.md` | Les consignes que Claude Code lit avant de travailler sur ce projet |
| `.env.example` | Le nom des clés à créer sur Vercel (jamais leur valeur) |

Les contenus sont enregistrés **dans votre navigateur** : rien ne part sur Internet, et rien n'est partagé
avec vos collègues tant que vous n'avez pas branché Supabase (demande n° 6).

Média Sahel, ses auteurs et ses contenus sont inventés pour la formation.
