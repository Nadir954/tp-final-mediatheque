# TP final Médiathèque — Réponses

Dépôt Git public : https://github.com/Nadir954/tp-final-mediatheque

Le document répond aux questions Q0.1 à Q14.4. Les étapes initiales décrivent le comportement attendu du code transitoire de l’énoncé. Le projet livré correspond à l’état final de l’application.

## Étape 0 — Configuration

**Q0.1.** Le proxy laisse le navigateur appeler la même origine sur le port 5173. Vite relaie ensuite `/api` au port 3001, sans le préfixe. En production, un reverse proxy peut exposer le même chemin. Une API séparée demande une URL appropriée et une politique CORS configurée côté serveur.

**Q0.2.** TypeScript utilise `paths` pour le contrôle des types et l’éditeur. Vite utilise son alias pour résoudre les modules en développement et au build. Un seul réglage peut laisser fonctionner un outil alors que l’autre signale un import introuvable.

**Q0.3.** `react` et `zod` sont des dépendances de l’application. `tailwindcss` sert à produire le CSS au build et `json-server` sert à lancer l’API de démonstration, d’où leur place en dépendances de développement. Un déploiement de cette API comme service devrait aussi installer ses dépendances effectives.

**Q0.4.** `tsc -b` contrôle les types avant la production des fichiers. Vite peut effacer les annotations et rendre « abc » même si la variable est déclarée `number`. Le build composé s’arrête sur cette incompatibilité.

**Q0.5.** Une variable `VITE_*` utilisée par le client est exposable à l’utilisateur. La clé payante doit rester sur un serveur qui appelle le fournisseur et applique ses propres règles d’accès.

## Étape 1 — Schémas et dates

**Q1.1.** `Book` vient de `z.infer<typeof BookSchema>`. La structure et les types des champs sont décrits par le schéma, qui sert aussi à valider à l’exécution. Le prédicat du module 2 aurait été une seconde description à maintenir.

**Q1.2.** `BookInputSchema` représente la saisie et `BookSchema` ajoute les informations gérées par le serveur. Le formulaire envoie ISBN, titre, auteur, genre et année. Le serveur attribue `id`, `borrowedBy` et `dueDate`.

**Q1.3.** JSON transporte des chaînes, nombres, booléens, tableaux, objets et valeurs nulles. Une chaîne ISO exprime une date civile sans dépendre de l’heure ni du fuseau du destinataire.

**Q1.4.** Instancier les formateurs une seule fois évite de les reconstruire à chaque rendu de carte. L’heure implicite d’une date ISO seule est minuit en UTC. Formatter également en UTC empêche un déplacement vers la veille dans un fuseau à l’ouest de Greenwich.

**Q1.5.** `Record<string, string>` accepte un ensemble quelconque de clés. Un genre manquant passe donc le contrôle. On perd aussi l’ensemble précis des clés connues de l’objet lors de l’inférence.

## Étape 2 — Composants et listes

**Q2.1.** `BookCard` est une définition de composant. Avec six livres, `BookGrid` construit six éléments React `<BookCard>`, associés à six instances logiques dans l’arbre. Chacune produit un article dans le DOM.

**Q2.2.** Le `Pick` décrit les deux champs réellement lus. On peut rendre la disponibilité d’un objet `{ borrowedBy: null, dueDate: null }` sans construire un livre complet.

**Q2.3.** L’identifiant stable attache l’identité et le state local au livre. Si la clé est l’index, un changement de tri peut garder les détails ouverts à la même position pour un autre titre.

**Q2.4.** Avec les seuils Tailwind par défaut, la grille passe à deux colonnes à partir de `sm` (40 rem) et à quatre à partir de `lg` (64 rem). En dessous de `sm`, elle reste à une colonne.

## Étape 3 — État local

**Q3.1.** Le parent possède les filtres parce qu’il pilote à la fois les contrôles, le compteur et la grille. Un state privé dans les contrôles laisserait les autres composants sans valeur à partir de laquelle calculer leur affichage.

**Q3.2.** Chaque carte possède son propre état d’ouverture. Le mettre dans le parent lui ferait gérer l’identité de toutes les cartes et leurs ouvertures sans qu’un autre composant en ait besoin.

**Q3.3.** La forme fonctionnelle lit la valeur la plus récente dans la file de mises à jour. Si deux changements sont traités à partir du même rendu, la forme avec `filters` peut rétablir les anciennes valeurs écrasées par le premier changement.

**Q3.4.** Une assertion `as Genre` disparaît à l’exécution. Une valeur inconnue pourrait alors atteindre le filtre ou le dictionnaire et produire zéro résultat ou un libellé absent. Le parseur ramène la valeur à un état connu.

## Étape 4 — Chargement avec un effet

**Q4.1.** Une union impose un ensemble cohérent de champs par état. Elle empêche par exemple un état simultanément « en cours de chargement », « en erreur » et « succès avec des livres ».

**Q4.2.** Un `setState` synchrone dans l’effet relance immédiatement un rendu après celui qui vient d’être validé. Pour un chargement piloté par une clé, on peut faire dériver l’état de la clé courante, le déclencher avant l’effet ou déléguer à une bibliothèque de requêtes.

**Q4.3.** Le hook relance la requête quand le genre change, y compris vers un genre déjà visité : le message « Chargement… » réapparaît, car aucun cache ne conserve les résultats. Le drapeau `ignore` écarte les réponses obsolètes sans interrompre le réseau. Il manque notamment le cache, la déduplication, l’annulation de la requête, la stratégie de nouvelles tentatives et l’invalidation après mutation.

**Q4.4.** Le statut décrit le résultat HTTP et le code distingue plusieurs causes métier pour un même statut. La fiche distingue les conflits d’emprunt et l’administration affiche le conflit d’ISBN sur son champ. La connexion distingue également un 401 d’une panne.

## Étape 5 — TanStack Query

**Q5.1.** TanStack Query fournit le cycle de vie, les statuts, `refetch` et les nouvelles tentatives. Chaque requête écrit sous sa clé et peut utiliser un `AbortSignal`, ce qui isole les réponses de genres différents.

**Q5.2.** `isPending` indique que la requête est au statut `pending`, avant un premier succès ou une première erreur. `isFetching` indique une requête en cours. De retour sur un genre encore en cache mais périmé, les données restent visibles et `isFetching` peut être vrai avec `isPending` faux. Si elles sont encore fraîches, aucune requête n’est nécessaire. Dans E5.3, avec le `staleTime` par défaut de zéro et une entrée encore en cache, `isPending` est faux et `isFetching` est vrai pendant la nouvelle requête.

**Q5.3.** `staleTime` fixe la durée de fraîcheur. `gcTime` règle combien de temps une entrée inactive reste en mémoire. Un cache trop longtemps considéré frais peut présenter un exemplaire comme disponible alors qu’il vient d’être emprunté.

**Q5.4.** Une factory réunit clé, fonction de requête et options. La fiche, son loader, le préchargement et les mutations utilisent ainsi les mêmes conventions. Changer la clé à un seul endroit évite un cache partagé par erreur ou une invalidation manquée.

## Étape 6 — Routage

**Q6.1.** `/` monte le layout commun. `catalogue/:bookId` correspond à la fiche et lit `12`. Le layout affiche l’en-tête et la fiche s’affiche à l’emplacement de son `Outlet`.

**Q6.2.** Le routeur contient l’historique, les souscriptions et l’état de navigation. Le créer une fois évite de réinitialiser cet état et de répéter son initialisation à chaque rendu.

**Q6.3.** `Link` déclenche une navigation déclarative. `NavLink` fournit en plus un état actif, utile dans un menu. `useNavigate` sert aux navigations impératives, par exemple après une connexion réussie.

**Q6.4.** `replace` remplace l’entrée actuelle. Sans lui, un retour arrière pourrait retrouver `/` et déclencher de nouveau la redirection vers le catalogue.

## Étape 7 — URL, résultats et pagination

**Q7.1.** L’URL peut être éditée, copiée, enregistrée ou venir d’une ancienne version. Zod transforme la page en nombre et fournit des valeurs de repli avant que les paramètres n’alimentent une requête ou une clé de cache.

**Q7.2.** Le nouveau filtre peut produire moins de pages. Repartir de la première évite un résultat vide alors que des titres correspondent sur une page plus basse.

**Q7.3.** En local, filtrer un petit jeu déjà chargé répond immédiatement. Côté serveur, on évite de télécharger et de garder tout le catalogue en mémoire. Le seuil dépend de la taille des objets, du réseau, du matériel, de la fréquence de mise à jour et du budget de latence.

**Q7.4.** Une nouvelle clé sans donnée en cache ferait basculer le catalogue vers le fallback Suspense à chaque frappe. `useQuery` avec `keepPreviousData` conserve le formulaire et les résultats précédents pendant la requête.

## Étape 8 — Organisation par fonctionnalité

**Q8.1.** Les écrans, requêtes, schémas et composants d’un même besoin sont proches. Pour supprimer une fonctionnalité, on peut supprimer son dossier, ses routes et les usages de l’interface publique.

**Q8.2.** Tout import depuis une feature rendrait le code partagé dépendant d’un cas métier et pourrait créer un cycle. Le code métier peut dépendre de `shared/` et y trouver ses briques génériques.

**Q8.3.** L’index public limite les symboles utilisés par les autres features. Les règles d’import du linter interdisent les accès profonds par alias. Une modification interne reste locale si les exports publics conservent leur contrat.

## Étape 9 — Loaders, préchargement et Suspense

**Q9.1.** `useEffect` lance le chargement après le rendu validé. `useQuery` s’abonne à la requête au montage du composant. Le loader démarre pendant la navigation, avant le rendu de la fiche. Un survol ou un focus peut encore avancer son démarrage.

**Q9.2.** Le loader alimente le même cache que l’écran. La prélecture et le rendu réutilisent la même donnée. L’invalidation après emprunt peut actualiser cette fiche et les listes sans maintenir une copie dans le routeur.

**Q9.3.** `data` est de type `Book`. Tant que la requête initiale attend, le composant suspend son rendu. Une erreur initiale remonte à la limite d’erreur. Quand le hook permet au rendu de continuer, la donnée est disponible.

**Q9.4.** Un changement de recherche doit laisser le catalogue visible et utilisable. La fiche correspond à une ressource unique. Le loader prépare la donnée et Suspense fournit un fallback si une lecture initiale est encore nécessaire.

## Étape 10 — Session et thème

**Q10.1.** Ce sont des états de client utilisés dans plusieurs écrans et persistés entre deux ouvertures. Zustand fournit des sélecteurs ciblés et un middleware de persistance. Un Context pourrait convenir, avec une gestion supplémentaire du stockage et des souscriptions.

**Q10.2.** Le stockage peut être modifié dans les outils du navigateur, par une version antérieure ou par JavaScript sur la même origine. Le schéma évite d’hydrater une structure inconnue. Une chaîne `admin` valide reste une donnée du client et ne constitue aucune preuve d’autorisation serveur.

**Q10.3.** Un cookie `HttpOnly`, `Secure` et doté d’un `SameSite` adapté évite la lecture directe par JavaScript. Le serveur doit aussi traiter le risque CSRF selon l’architecture. Le stockage local expose la valeur à JavaScript sur l’origine.

**Q10.4.** Le formulaire de connexion comporte deux saisies et un message serveur. Une Action React, `useActionState` et `useFormStatus` couvrent ce flux. Le formulaire d’ajout de livre en administration a besoin de davantage de validation et de messages par champ.

**Q10.5.** Oui. Le thème synchronise une préférence React avec une ressource externe, la classe de `document.documentElement`. À l’étape 3, la liste filtrée est une valeur dérivée des entrées du rendu et n’a pas besoin d’être synchronisée par effet.

## Étape 11 — Mutations et emprunts

**Q11.1.** Le compteur est dérivé de la liste empruntée, qui appartient au serveur. Réutiliser la clé de requête de la page permet au compteur, au retour optimiste et à l’invalidation de partager une seule donnée.

**Q11.2.** La clé `["books"]` correspond par préfixe aux catalogues paginés, fiches et listes d’emprunts. Les requêtes actives sont rechargées par défaut et les inactives sont marquées périmées jusqu’à une nouvelle utilisation.

**Q11.3.** Le serveur tranche la disponibilité et le quota de l’emprunt, qui peuvent changer entre la lecture et le clic. Le retour peut retirer immédiatement une ligne existante et remettre l’instantané si la requête échoue.

**Q11.4.** Une requête déjà en cours pourrait livrer une ancienne liste et réafficher le livre au-dessus de la mise à jour locale. L’annulation avant la lecture de l’instantané limite cette course.

**Q11.5.** Un code stable permet de localiser le message, de l’adapter à l’écran et de distinguer de manière fiable deux conflits 409. Les textes de l’interface peuvent évoluer sans modifier le contrat de l’API.

## Étape 12 — Formulaire d’administration

**Q12.1.** La règle de l’année est définie dans le schéma d’entrée, dans un seul fichier source. Le type en est inféré et le schéma de réponse l’étend. Un test dédié à l’ancienne limite devrait évoluer avec le contrat.

**Q12.2.** Un client peut être modifié ou remplacé par un appel direct. Le serveur doit contrôler la validité du champ et vérifier l’unicité sur ses propres données, au moment de l’écriture. En production, une contrainte unique garantit aussi la cohérence entre écritures concurrentes.

**Q12.3.** Une Action React suffit pour la connexion et gère le statut d’envoi. React Hook Form facilite l’enregistrement des cinq champs, la conversion du nombre, la résolution Zod et la remontée des conflits serveur au bon endroit.

## Étape 13 — Interface et accessibilité

**Q13.1.** Disposer du code source dans le projet facilite la personnalisation et la revue. L’équipe doit suivre les changements amont et appliquer elle-même les corrections à sa copie.

**Q13.2.** Radix fournit le comportement, la gestion du focus et les interactions accessibles. MUI fournit aussi un système visuel, des composants stylés et des conventions de thème.

**Q13.3.** Le CSS-in-JS au runtime peut ajouter du travail JavaScript pour générer et injecter des styles et compliquer certaines intégrations par rendu serveur. Tailwind produit des règles CSS au build. La sélection des classes au rendu n’implique pas de générer leurs règles dans le navigateur.

## Étape 14 — Tests

**Q14.1.** MSW intercepte HTTP à la frontière. Le test couvre donc la construction de l’URL et du corps, la couche `fetch`, les statuts et la validation Zod. Un mock du module de livres court-circuiterait ce trajet.

**Q14.2.** Les rôles, noms et labels testent ce que l’utilisateur peut percevoir et permettent de détecter certains défauts d’accessibilité. Une classe indique un détail de présentation. Un identifiant de test reste utile quand aucune sélection sémantique ne convient.

**Q14.3.** Un nouveau client empêche une entrée de cache ou une mutation d’un autre scénario de modifier le résultat du test. Désactiver les retries évite aussi d’attendre plusieurs demandes avant de vérifier une erreur attendue.

**Q14.4.** Les tests de formatage, schémas et paramètres URL sont unitaires. Les écrans catalogue, connexion, administration et emprunts sont testés en intégration avec le vrai routeur et des réponses HTTP simulées. Les six scénarios Playwright ajoutés dans `e2e/mediatheque.spec.ts` couvrent aussi le navigateur réel, le proxy, la persistance, les écritures sur une base isolée et le parcours de Tom de la connexion au retour. Il resterait notamment à couvrir plusieurs navigateurs, les petits écrans et les courses entre plusieurs lecteurs.

