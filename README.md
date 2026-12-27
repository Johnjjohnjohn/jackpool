# Jackpool

Version de test de Jackpool : six jeux de hasard en cagnotte commune, joués avec des Jacks, une monnaie virtuelle sans valeur réelle.

## Ce que contient ce dossier

- `server.js` : le serveur. Il lance une partie par minute à chaque table, enregistre les mises, paie les gagnants et organise les tirages des super cagnottes à 12 h et 21 h (heure de Paris).
- `db.js` : l'accès à la base de données (PostgreSQL en ligne, SQLite en local).
- `public/` : les pages du site (accueil et six jeux).
- `src/` et `build.py` : les morceaux qui servent à fabriquer les pages de `public/`.

## Réglages (variables d'environnement)

- `DATABASE_URL` : l'adresse de la base PostgreSQL (Neon). Sans elle, le serveur utilise un fichier SQLite local.
- `PORT` : fourni automatiquement par l'hébergeur.
- `BOTS_PER_TABLE` : nombre de bots qui jouent à chaque table (par exemple `10`, maximum 20). Sans cette variable, aucun bot ne joue. Les bots portent un prénom en B suivi de « btz » et d'un numéro (ex. « Bruno btz1 »), un badge 🤖 les signale aux joueurs, et ils jouent uniquement avec des Jacks virtuels. Ce pseudo est réservé : un vrai joueur ne peut pas le prendre. **À laisser éteint pour toute version avec argent réel.**

## Niveaux, quêtes et collection de dés

Réglés dans `progress.js`. Les bots n'y participent pas.

- **Expérience** : +10 XP par partie jouée (quelle que soit la mise), +5 XP par ticket de super cagnotte, +50 XP par quête terminée. Chaque niveau rapporte 10 Jacks, et 50 Jacks tous les 5 niveaux. Rangs : l'Inconnu, le Visage connu (niv. 3), l'Initié (5), l'Affranchi (10), le Bras droit (15), le Parrain de table (20), la Légende (30).
- **Quêtes du jour** : 3 par joueur et par jour (une générale, une sur un jeu précis, une « défi »), renouvelées à minuit (heure de Paris). Récompenses de 3 à 10 Jacks.
- **Bonus quotidien** : 5 Jacks le 1er jour, puis 8, 11, 14, 17 et 20 (maximum) les jours suivants. Un jour manqué fait repartir au 1er jour. Le jour change à minuit (heure de Paris).
- **Collection** (5 familles, chacune utilisée à sa table) : dés (Dé), pièces (Pile ou face), dos de cartes (Couleur et Bataille), gobelets (Gobelets) et pailles (Courte paille). Dans chaque famille, un objet est offert, trois se débloquent par le niveau ou les quêtes ou s'achètent avec des Jacks, et le dernier (Diamant, Obsidienne, Nacre, Cristal, Arc-en-ciel) ne se gagne qu'avec les quêtes. Le catalogue complet est dans `progress.js`. Les achats apparaissent sur la page Banque (« boutique »).

## Tester les comptes avec des bots

`node test/bots.js` lance une copie privée du site sur une base jetable, y fait jouer 60 bots, tire les super cagnottes et vérifie que chaque Jack est compté, ainsi que l'expérience, les quêtes et les récompenses de niveau.

## Le Jack

Le Jack est la monnaie virtuelle de Jackpool. Il ne s'achète pas et ne s'échange ni contre de l'argent, ni contre une crypto, ni contre des cadeaux. Les montants sont enregistrés en centièmes de Jack. Les dessins de la pièce sont dans `src/parts/jack.svg` (grande) et `src/parts/jack-mini.svg` (icône à côté des montants).

## Entrée sur invitation

Pour créer un compte, il faut un code d'invitation (`JACK-XXXXXX`). Chaque membre en reçoit trois, chaque code ne sert qu'une fois, et l'administrateur peut en créer d'autres depuis l'accueil. Le premier compte entre sans code. Pour ouvrir le site à tous : variable d'environnement `INVITES=off`. Test : `node test/invitations.js`.

## La table du fond (cachée)

Réglée dans `cave.js`. Un joueur la trouve en touchant trois fois la vieille pièce de l'accueil, puis en répondant à l'énigme de la semaine (elle change le lundi à minuit). Jeu : huit clés, un coffre. Ouverte le vendredi et le samedi de 21 h à 1 h (heure de Paris). L'administrateur y a toujours accès, voit la réponse et peut l'ouvrir hors horaires depuis l'accueil. Les bots n'y jouent que lorsqu'elle est ouverte. Pour les tests : `CAVE=always`. Test : `node test/cave.js`.

## Règles importantes

- Le **premier compte créé** devient administrateur : il peut lancer un tirage de super cagnotte à tout moment pour faire une démonstration.
- Chaque nouveau compte reçoit 100 Jacks. Sous 1 Jack, un bouton « Recharger » remet le solde à 100.
- Interdit aux moins de 18 ans. Version de test uniquement : aucun argent réel.

## Lancer en local

Il faut Node.js 22.5 ou plus récent.

```
npm install
npm start
```

Puis ouvrir http://localhost:3000.
