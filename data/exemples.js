/* Contenus d'exemple — tous FICTIFS. Média Sahel, ses auteurs et ses produits sont inventés.
   Remplacez-les par vos propres contenus, ou videz la liste (EXEMPLES.contenus = []).
   Les échéances sont calculées à partir d'aujourd'hui (jours en plus ou en moins). */
window.EXEMPLES = {
  organisation: "Média Sahel",
  statuts: [
    { id: "brouillon", nom: "Brouillon", couleur: "var(--brouillon)" },
    { id: "relire", nom: "À relire", couleur: "var(--relire)" },
    { id: "valide", nom: "Validé", couleur: "var(--valide)" },
    { id: "publie", nom: "Publié", couleur: "var(--publie)" }
  ],
  canaux: ["Site web", "LinkedIn", "Instagram", "Newsletter", "Fiche produit"],
  auteurs: ["Salma Bennani", "Youssef Amrani", "Nadia Kettani", "Karim Ouazzani"],
  contenus: [
    {
      titre: "Cinq coopératives d'argan qui misent sur la traçabilité",
      canal: "Site web", auteur: "Salma Bennani", statut: "brouillon", jours: 4,
      corps: "# Cinq coopératives d'argan qui misent sur la traçabilité\n\nDans la région d'Essaouira, plusieurs coopératives fictives testent un **code QR** sur chaque flacon. Le client voit qui a récolté, quand, et à quel prix le litre a été payé aux femmes de la coopérative.\n\nCe qui change pour elles :\n- moins d'intermédiaires\n- un prix plus stable\n- des commandes directes depuis l'étranger\n\nIl reste a vérifier les chiffres de la coopérative Tifawt avant publication.",
      commentaires: [{ auteur: "Nadia Kettani", texte: "Bon angle. Il manque une citation d'une productrice.", jours: -1 }]
    },
    {
      titre: "Newsletter de décembre : ce qu'il ne fallait pas rater",
      canal: "Newsletter", auteur: "Youssef Amrani", statut: "brouillon", jours: 9,
      corps: "Bonjour à toutes et à tous,\n\nCe mois-ci, la rédaction a suivi trois sujets : la saison des dattes, la nouvelle ligne de bus Rabat–Salé (fictive) et le salon des artisans de Fès.\n\nÀ compléter : liens vers les trois articles, photo de couverture.",
      commentaires: []
    },
    {
      titre: "Fiche produit — Huile d'argan alimentaire 250 ml",
      canal: "Fiche produit", auteur: "Karim Ouazzani", statut: "relire", jours: 1,
      corps: "**Huile d'argan alimentaire, 250 ml**\n\nPressée à froid à partir d'amandes torréfiées. Goût de noisette, idéale sur un amlou maison ou en filet sur un tajine.\n\n- Origine : coopérative partenaire (fictive), région d'Essaouira\n- Conservation : à l'abri de la lumière, 12 mois\n- Prix conseillé : 145 MAD\n\nCette huile est sans aucun doute la meilleure du marché.",
      commentaires: [{ auteur: "Salma Bennani", texte: "« La meilleure du marché » : on ne peut pas le prouver, à retirer.", jours: 0 }]
    },
    {
      titre: "Post LinkedIn : nos lecteurs ont doublé en un an",
      canal: "LinkedIn", auteur: "Nadia Kettani", statut: "relire", jours: -2,
      corps: "En un an, Média Sahel est passé de 12 000 à 24 500 lecteurs par mois. Merci à vous.\n\nCe qui a marché : des articles plus courts, une newsletter le dimanche, et des reportages photo dans les régions.\n\nQuel sujet voulez-vous que nous couvrions en 2027 ?",
      commentaires: []
    },
    {
      titre: "Reportage : une journée au marché de gros de Casablanca",
      canal: "Site web", auteur: "Youssef Amrani", statut: "valide", jours: 2,
      corps: "## 4 h 30, les premiers camions\n\nLe marché s'éveille avant la ville. Les grossistes comparent les cagettes de tomates à la lampe frontale.\n\n## 7 h, les prix sont fixés\n\nUn kilo de tomates se négocie ce matin entre 3 et 4 MAD (chiffres fictifs pour l'exemple).",
      commentaires: [{ auteur: "Karim Ouazzani", texte: "Validé pour moi. Publication jeudi ?", jours: -1 }]
    },
    {
      titre: "Carrousel Instagram : 4 recettes avec des dattes",
      canal: "Instagram", auteur: "Salma Bennani", statut: "valide", jours: 5,
      corps: "Diapo 1 — 4 recettes avec des dattes, prêtes en 15 minutes\nDiapo 2 — Smoothie dattes-banane\nDiapo 3 — Boules d'énergie au sésame\nDiapo 4 — Salade d'orange, dattes et cannelle\nDiapo 5 — Lait aux dattes du soir\nDiapo 6 — Enregistrez ce post pour le ftour",
      commentaires: []
    },
    {
      titre: "Guide : bien choisir son thé vert à la menthe",
      canal: "Site web", auteur: "Karim Ouazzani", statut: "publie", jours: -6,
      corps: "Le thé vert gunpowder reste la base du thé à la menthe. On le reconnaît à ses feuilles roulées en petites billes.\n\n- Choisir des billes serrées et brillantes\n- Rincer le thé une première fois\n- Ajouter la menthe fraîche au dernier moment",
      commentaires: []
    },
    {
      titre: "Annonce : la rédaction recrute un ou une photographe",
      canal: "LinkedIn", auteur: "Nadia Kettani", statut: "publie", jours: -10,
      corps: "Média Sahel recrute un ou une photographe pour ses reportages en région. Poste basé à Rabat, déplacements fréquents.\n\nEnvoyez trois photos et deux lignes sur vous à l'adresse de la rédaction.",
      commentaires: []
    }
  ]
};
