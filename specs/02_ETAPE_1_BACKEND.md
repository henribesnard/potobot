# Etape 1 - Backend Core (API, BDD, Auth)

**Version : v0.1.0**
**Branche : `feature/etape-1-backend`**
**Prerequis : v0.0.0**

## Objectif

Construire le backend complet avec la base de donnees, le systeme d'authentification adapte aux enfants (conformite COPPA/RGPD), et les endpoints API de base. A la fin de cette etape, un utilisateur peut creer un compte, se connecter, et le backend gere la persistance des donnees.

## Livrables

### 1.1 - Schema de base de donnees (Prisma)

- [ ] Modele `User` :
  ```prisma
  model User {
    id            String   @id @default(cuid())
    username      String   @unique
    displayName   String
    avatarId      String
    age           Int?
    level         Int      @default(1)
    xp            Int      @default(0)
    streakDays    Int      @default(0)
    lastPlayedAt  DateTime?
    parentEmail   String?
    parentConsent Boolean  @default(false)
    createdAt     DateTime @default(now())
    updatedAt     DateTime @updatedAt
    profile       Profile?
    progression   Progression[]
  }
  ```
- [ ] Modele `Profile` :
  ```prisma
  model Profile {
    id              String @id @default(cuid())
    userId          String @unique
    user            User   @relation(fields: [userId], references: [id])
    potobotName     String @default("PotoBot")
    potobotSkinId   String @default("default")
    potobotHatId    String?
    potobotGlassesId String?
    potobotAntennaId String?
    potobotColorHex  String @default("#7C3AED")
    initialLevel    String @default("beginner") // beginner | intermediate
  }
  ```
- [ ] Modele `Progression` :

  ```prisma
  model Progression {
    id           String   @id @default(cuid())
    userId       String
    user         User     @relation(fields: [userId], references: [id])
    galaxyId     Int
    planetId     Int
    missionId    Int
    status       String   @default("locked") // locked | unlocked | in_progress | completed
    score        Int      @default(0)
    starsEarned  Int      @default(0) // 0 a 3
    attempts     Int      @default(0)
    completedAt  DateTime?
    createdAt    DateTime @default(now())
    updatedAt    DateTime @updatedAt

    @@unique([userId, galaxyId, planetId, missionId])
  }
  ```

- [ ] Modele `Achievement` :
  ```prisma
  model Achievement {
    id          String @id @default(cuid())
    code        String @unique
    title       String
    description String
    iconUrl     String
    xpReward    Int
  }
  ```
- [ ] Modele `UserAchievement` :

  ```prisma
  model UserAchievement {
    id            String   @id @default(cuid())
    userId        String
    achievementId String
    unlockedAt    DateTime @default(now())

    @@unique([userId, achievementId])
  }
  ```

- [ ] Migration initiale executee avec succes
- [ ] Seed de donnees de test

### 1.2 - Systeme d'authentification

- [ ] Configurer Supabase Auth (ou implementation JWT custom)
- [ ] Endpoint `POST /api/auth/register` :
  - Body : `{ username, displayName, parentEmail?, age? }`
  - Retourne : `{ user, accessToken, refreshToken }`
  - Si age < 13 : `parentEmail` obligatoire, `parentConsent` = false
- [ ] Endpoint `POST /api/auth/login` :
  - Body : `{ username }` (login simplifie pour enfants, pas de mot de passe complexe)
  - Retourne : `{ user, accessToken, refreshToken }`
- [ ] Endpoint `POST /api/auth/refresh` :
  - Body : `{ refreshToken }`
  - Retourne : `{ accessToken, refreshToken }`
- [ ] Endpoint `POST /api/auth/parent-consent` :
  - Body : `{ userId, consentToken }` (lien envoye par email au parent)
  - Active le compte de l'enfant
- [ ] Middleware `AuthGuard` pour proteger les routes
- [ ] Decorator `@CurrentUser()` pour injecter l'utilisateur dans les controllers

### 1.3 - API Utilisateur

- [ ] `GET /api/users/me` : retourne le profil complet de l'utilisateur connecte
- [ ] `PATCH /api/users/me` : met a jour le profil (displayName, avatar)
- [ ] `GET /api/users/me/progression` : retourne toute la progression
- [ ] `GET /api/users/me/achievements` : retourne les achievements debloques
- [ ] `DELETE /api/users/me` : supprime le compte (droit a l'effacement RGPD)

### 1.4 - API Progression

- [ ] `POST /api/progression/start` :
  - Body : `{ galaxyId, planetId, missionId }`
  - Demarre une mission (status -> in_progress)
- [ ] `POST /api/progression/complete` :
  - Body : `{ galaxyId, planetId, missionId, score, stars }`
  - Complete une mission, attribue les XP, met a jour le streak
- [ ] `GET /api/progression/summary` :
  - Retourne un resume : % de completion par galaxie, XP total, niveau

### 1.5 - Configuration Redis

- [ ] Installer et configurer Redis pour :
  - Cache des sessions utilisateur
  - Cache des donnees de progression (eviter les requetes DB repetees)
  - Rate limiting sur les endpoints d'authentification
- [ ] Module `CacheModule` NestJS configure

### 1.6 - Documentation API

- [ ] Swagger UI accessible sur `/api/docs` en mode dev
- [ ] Tous les endpoints documentes avec les DTOs
- [ ] Exemples de requetes/reponses

## Tests requis pour validation

### Tests unitaires - Services

```
T-1.1   AuthService.register() cree un utilisateur avec les bons defauts
T-1.2   AuthService.register() exige parentEmail si age < 13
T-1.3   AuthService.register() rejette un username deja pris (409)
T-1.4   AuthService.register() rejette un username vide (400)
T-1.5   AuthService.register() genere un accessToken valide
T-1.6   AuthService.login() retourne l'utilisateur existant
T-1.7   AuthService.login() rejette un username inconnu (404)
T-1.8   AuthService.refresh() genere un nouveau token si le refresh est valide
T-1.9   AuthService.refresh() rejette un refresh token expire (401)
T-1.10  UserService.getMe() retourne le profil complet avec la progression
T-1.11  UserService.updateMe() met a jour uniquement les champs fournis
T-1.12  UserService.deleteMe() supprime le user et toutes les donnees associees
T-1.13  ProgressionService.start() passe le status a in_progress
T-1.14  ProgressionService.start() rejette si la mission est locked
T-1.15  ProgressionService.complete() attribue les XP corrects
T-1.16  ProgressionService.complete() met a jour le streak si joue le jour precedent
T-1.17  ProgressionService.complete() reset le streak si plus de 24h sans jouer
T-1.18  ProgressionService.complete() debloque la mission suivante
T-1.19  ProgressionService.summary() calcule correctement le % de completion
```

### Tests d'integration - Endpoints

```
T-1.20  POST /api/auth/register retourne 201 avec un token
T-1.21  POST /api/auth/register retourne 400 si body invalide
T-1.22  POST /api/auth/register retourne 409 si username duplique
T-1.23  POST /api/auth/login retourne 200 avec le profil
T-1.24  POST /api/auth/login retourne 404 si utilisateur inconnu
T-1.25  GET /api/users/me retourne 401 sans token
T-1.26  GET /api/users/me retourne 200 avec un token valide
T-1.27  GET /api/users/me retourne le profil complet avec relations
T-1.28  PATCH /api/users/me met a jour et retourne le profil modifie
T-1.29  DELETE /api/users/me retourne 204 et supprime les donnees
T-1.30  POST /api/progression/start retourne 200 avec la progression mise a jour
T-1.31  POST /api/progression/complete retourne 200 avec les XP mis a jour
T-1.32  GET /api/progression/summary retourne le resume correct
T-1.33  Le rate limiting bloque apres 10 tentatives de login en 1 minute
```

### Tests de base de donnees

```
T-1.34  La migration Prisma s'applique sans erreur sur une DB vierge
T-1.35  Le seed insere les donnees de test sans erreur
T-1.36  Les contraintes d'unicite sont respectees (username, progression unique)
T-1.37  La suppression d'un User cascade sur Profile et Progression
T-1.38  Les index sont crees pour les requetes frequentes
```

### Tests de securite

```
T-1.39  Un token expire est rejete avec 401
T-1.40  Un token malformed est rejete avec 401
T-1.41  Un utilisateur ne peut pas acceder au profil d'un autre utilisateur
T-1.42  Les mots de passe/tokens ne sont jamais retournes dans les reponses
T-1.43  Les headers de securite sont presents (CORS, X-Content-Type-Options, etc.)
```

## Criteres d'acceptation

- [ ] La base de donnees PostgreSQL est provisionnee et accessible
- [ ] Toutes les migrations s'appliquent sans erreur
- [ ] L'authentification fonctionne de bout en bout (register -> login -> access)
- [ ] Le consentement parental est gere pour les moins de 13 ans
- [ ] La suppression de compte efface toutes les donnees (RGPD)
- [ ] Le rate limiting protege les endpoints sensibles
- [ ] Swagger documente tous les endpoints
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 43 tests passent
2. Couverture >= 80% sur les services et controllers
3. CI verte
4. Merge dans `develop`, tag `v0.1.0`
