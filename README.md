# Médiathèque

TP final React et TypeScript. Le projet utilise le serveur et les jeux de données fournis dans l’énoncé.

## Démarrage

Depuis ce dossier, avec Node.js 22.12 ou plus récent et un accès au registre npm, préparez l’environnement et démarrez l’API.

```powershell
npm install
npm run db:reset
npm run api
```

Dans un deuxième terminal, toujours dans ce dossier.

```powershell
npm run dev
```

Ouvrez [http://localhost:5173](http://localhost:5173). Le proxy Vite relaie les appels `/api` vers le serveur du TP sur le port 3001. Relancez `npm run db:reset` pour retrouver les données initiales.

| Compte de démonstration | Mot de passe | Cas à vérifier |
| --- | --- | --- |
| `tom@mediatheque.fr` | `tom` | Emprunter « Fondation », puis le rendre |
| `lea@mediatheque.fr` | `lea` | Limite de trois emprunts et libellé de retard |
| `admin@mediatheque.fr` | `admin` | Ajouter un livre dans la modale d’administration |

## Vérifications

```powershell
node scripts/check-db.ts
node scripts/check-db.ts db-corrompu.json
npm run typecheck
npm run lint
npm run build
npm run test:run
```

Le contrôle du jeu corrompu se termine avec le code 1 et détaille les trois livres rejetés. Les tests utilisent MSW et s’exécutent sans démarrer l’API. Pour les vérifications manuelles, les options `npm run api -- --delay 1500`, `--jitter 2000` et `--file db-corrompu.json` permettent de simuler la latence et les données invalides.

## Remise

Les réponses aux questions figurent dans `REPONSES.md`. Le lien distant reste à renseigner avec l’URL du dépôt de remise communiquée pour le TP. Le serveur fourni est un serveur de démonstration et la session locale représente l’état du client. Une API déployée devrait authentifier et autoriser ses propres opérations.

