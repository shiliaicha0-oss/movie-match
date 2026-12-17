AICHA SHILI - IBTIHEL SAIDI
# Movie Match

Application mobile **Ionic (Angular)** de gestion de films préférés, avec un système de **matching** entre utilisateurs qui ont des goûts proches.

Projet réalisé en binôme dans le cadre d'un mini-projet Ionic.

## Fonctionnalités

**Utilisateur**
- Inscription : nom, prénom, âge et photo prise avec la caméra
- Connexion / déconnexion
- Liste de films populaires (API TMDB)
- Playlist personnelle de films favoris (ajout et retrait avec le bouton cœur)
- Matching : affichage des utilisateurs dont les goûts correspondent à au moins 75 %

**Administrateur**
- Ajout de films à la base (recherche TMDB)
- Désactivation et réactivation d'un utilisateur (sans suppression)
- Page `/admin` protégée par un garde de route

## Technologies

| Élément | Choix |
|---|---|
| Front | Ionic, Angular (composants standalone), Capacitor |
| Authentification | Firebase Authentication (e-mail / mot de passe) |
| Base de données | Cloud Firestore |
| Films | API TMDB |
| Caméra | `@capacitor/camera` et `@ionic/pwa-elements` (webcam dans le navigateur) |

## Structure du projet

```
src/app/
  guards/      admin.guard.ts
  models/      movie.model.ts
  services/    auth, tmdb, movie, admin, matching
  utils/       matching.ts (calcul du score)
  home/        liste des films populaires
  pages/       login, register, favorites, matches, admin
```

## Données Firestore

- `users/{uid}` : nom, prénom, âge, email, photo (base64), `role` (`user` ou `admin`), `active` (booléen), `favorites` (liste d'identifiants TMDB)
- `movies/{id}` : titre, année, genres, acteurs principaux, affiche, résumé

La photo est stockée en base64 (qualité réduite) directement dans Firestore, car Firebase Storage nécessite un forfait payant.

## Algorithme de matching

Chaque utilisateur est décrit par un profil construit à partir de ses films favoris : les films, leurs genres, leurs acteurs principaux et leurs décennies de sortie.

Pour chaque critère, on calcule l'**indice de Jaccard** entre deux utilisateurs (éléments communs / éléments au total, de 0 à 1). Le score global est la somme pondérée :

| Critère | Poids |
|---|---|
| Films en commun | 30 % |
| Genres | 30 % |
| Acteurs | 20 % |
| Décennies de sortie | 20 % |

Seuls les utilisateurs avec un score **supérieur ou égal à 75 %** sont affichés (constante `SEUIL` dans `src/app/utils/matching.ts`).

Exemple : deux utilisateurs avec 5 favoris dont 4 en commun obtiennent environ 84 %.

## Installation

Prérequis : Node.js 24 ou plus récent, Git, Ionic CLI (`npm install -g @ionic/cli`).

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/shiliaicha0-oss/movie-match.git
   cd movie-match
   git checkout develop
   npm install
   ```
2. Créer le fichier `src/environments/secrets.ts` (non versionné) avec votre clé TMDB :
   ```ts
   export const secrets = { tmdbKey: 'VOTRE_CLE_TMDB' };
   ```
   Un modèle est fourni dans `secrets.example.ts`. Une clé gratuite s'obtient sur themoviedb.org (Settings, API).
3. Lancer l'application :
   ```bash
   ionic serve
   ```
4. Ouvrir l'adresse affichée dans le terminal (par exemple `http://localhost:8100`).

La configuration Firebase se trouve dans `src/environments/environment.ts`.

## Utilisation

1. Créer un compte sur `/register` (autoriser la webcam pour la photo).
2. Se connecter sur `/login`, puis mettre des films en favoris avec le cœur.
3. Consulter la playlist (`/favorites`) et les utilisateurs compatibles (`/matches`).
4. **Devenir administrateur** : dans la console Firebase (Firestore, collection `users`), passer le champ `role` du document de l'utilisateur de `user` à `admin`, puis ouvrir `/admin`.

## Organisation du travail

- Une branche par fonctionnalité (`feature/...`) créée à partir de `develop`
- Pull Request vers `develop`, relue et fusionnée par l'autre membre du binôme
- Fusion de `develop` dans `main` pour la version finale
- Commits courts et nommés (`feat:`, `fix:`, `docs:`, `chore:`)

## Limites et améliorations possibles

- Firestore est en mode test : en production, il faudrait des règles de sécurité (chaque utilisateur modifie uniquement son document, seul un admin modifie `role` et `active`).
- La protection de la page admin est côté client ; seules des règles Firestore protégeraient réellement les écritures.
- La désactivation d'un compte est vérifiée à la connexion.
- La clé TMDB est utilisée côté client ; en production, on passerait par un petit backend.
- Le matching est calculé côté client : adapté à quelques dizaines d'utilisateurs, une Cloud Function serait nécessaire pour un grand nombre.
- Pas de tests automatisés (tests manuels).

## Auteures

- Aicha ([shiliaicha0-oss](https://github.com/shiliaicha0-oss))
- Ibtihel ([ibtihelsaidi23](https://github.com/ibtihelsaidi23))
