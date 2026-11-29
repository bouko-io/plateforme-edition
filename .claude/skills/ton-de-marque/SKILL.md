---
name: ton-de-marque
description: Aide à écrire le ton de la marque (5 à 8 règles concrètes) que Claude applique dans le bouton « Ton de la marque » et que le sous-agent relecteur vérifie. À utiliser quand on parle de ton, de style, de charte éditoriale, de « voix de la marque », ou quand on adapte la plateforme à une nouvelle organisation.
---

# Ton de la marque

Le ton est écrit dans `api/claude.js`, constante `TON_DE_LA_MARQUE`. Il sert à deux endroits :
le bouton « Ton de la marque » du panneau Claude, et le sous-agent `relecteur`.

## 1. Poser ces questions (une à la fois)

1. Pour qui écrivez-vous ? (métier, âge, ce qu'ils savent déjà)
2. Tutoiement ou vouvoiement ?
3. Trois adjectifs pour votre ton (exemple : direct, chaleureux, précis).
4. Trois choses que vous ne voulez **jamais** lire dans vos textes (mots, tournures, promesses).
5. Un texte que vous trouvez parfaitement « vous » (collez-le) et un qui ne l'est pas du tout.

## 2. Écrire 5 à 8 règles

- Chaque règle se vérifie sur une phrase : « Phrases de moins de 20 mots » plutôt que « Être concis ».
- Au moins une règle sur ce qu'on évite.
- Au moins une règle sur la fin des textes (question, information utile, appel à l'action).
- Pas de règle contradictoire avec une autre.

## 3. Vérifier

Montrer les règles, demander l'accord, les mettre dans `TON_DE_LA_MARQUE`, puis essayer le bouton
« Ton de la marque » sur un contenu d'exemple (en démonstration sans clé, le résultat ne reflète pas encore
les règles : c'est normal, il faut la clé sur Vercel). Proposer un commit : « Ton de la marque : nos règles ».
