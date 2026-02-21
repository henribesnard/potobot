# Etape 0 - Ossature du projet & Infrastructure

**Version : v0.0.0**
**Branche : `feature/etape-0-ossature`**

## Objectif

Mettre en place l'architecture monorepo, la CI/CD, les outils de qualite de code, et la structure de base du projet. A la fin de cette etape, le projet compile, les tests passent (meme vides), et la CI/CD est fonctionnelle.

## Livrables

### 0.1 - Initialisation du monorepo Turborepo

- [ ] Initialiser le repo Git avec `git init`
- [ ] Configurer le remote `origin` vers `https://github.com/henribesnard/potobot.git`
- [ ] Creer la structure Turborepo :

```
potobot/
  apps/
    mobile/        # Expo React Native (blank template)
    api/           # NestJS application
  packages/
    shared/        # Types TypeScript partages
    ui/            # Composants UI (vide pour l'instant)
    ml-engine/     # Placeholder TensorFlow.js
    mission-engine/ # Placeholder moteur de missions
  turbo.json
  package.json
  tsconfig.base.json
```

### 0.2 - Configuration de l'app mobile (Expo)

- [ ] Creer l'app Expo avec `npx create-expo-app@latest`
- [ ] Configurer TypeScript strict
- [ ] Configurer le fichier `app.json` avec les metadonnees PotoBot :
  - Nom : "PotoBot"
  - Slug : "potobot"
  - Version : "0.0.0"
  - Orientation : portrait
  - Icone placeholder
  - Splash screen placeholder (fond violet #7C3AED)
- [ ] Installer les dependances de base :
  - `expo-router` (navigation)
  - `react-native-reanimated` (animations)
  - `lottie-react-native` (animations Lottie)
  - `expo-font` (polices Baloo 2 + Nunito)
- [ ] Verifier que l'app se lance sur simulateur iOS et Android

### 0.3 - Configuration du backend NestJS

- [ ] Creer le projet NestJS avec `nest new api`
- [ ] Configurer TypeScript strict
- [ ] Installer Prisma et configurer le schema initial (vide, juste la connexion)
- [ ] Installer et configurer les modules de base :
  - `@nestjs/config` (variables d'environnement)
  - `@nestjs/swagger` (documentation API auto)
  - `class-validator` + `class-transformer` (validation DTO)
- [ ] Creer un endpoint health-check : `GET /api/health` -> `{ status: "ok", version: "0.0.0" }`
- [ ] Configurer les fichiers `.env.example` et `.env` (git-ignores)

### 0.4 - Packages partages

- [ ] `packages/shared/` :
  - `src/types/index.ts` : exports vides
  - `src/constants/index.ts` : constantes de base (APP_NAME, VERSION)
  - `package.json` avec le nom `@potobot/shared`
- [ ] `packages/ui/` :
  - Placeholder avec un composant `<Text>` basique
  - `package.json` avec le nom `@potobot/ui`
- [ ] `packages/ml-engine/` :
  - Placeholder README
  - `package.json` avec le nom `@potobot/ml-engine`
- [ ] `packages/mission-engine/` :
  - Placeholder README
  - `package.json` avec le nom `@potobot/mission-engine`

### 0.5 - Outillage qualite de code

- [ ] ESLint configuree avec les regles TypeScript + React Native + NestJS
- [ ] Prettier configure (singleQuote, trailingComma, semi)
- [ ] Husky + lint-staged pour les pre-commit hooks :
  - Lint automatique sur les fichiers stages
  - Format automatique
- [ ] Fichier `.editorconfig`
- [ ] Fichier `.gitignore` complet (node_modules, .env, builds, etc.)

### 0.6 - CI/CD GitHub Actions

- [ ] Workflow `.github/workflows/ci.yml` :
  - Trigger : push sur `develop` et `main`, pull requests
  - Jobs :
    1. **lint** : ESLint + Prettier check
    2. **test-api** : tests unitaires du backend
    3. **test-mobile** : tests unitaires du mobile
    4. **build-api** : compilation NestJS
    5. **build-mobile** : compilation Expo (web uniquement pour la CI)
- [ ] Workflow `.github/workflows/release.yml` :
  - Trigger : tag `v*`
  - Job : creer une Release GitHub avec le changelog

### 0.7 - Fichiers de projet

- [ ] `README.md` avec :
  - Description du projet
  - Instructions d'installation
  - Instructions de lancement (dev)
  - Architecture du monorepo
- [ ] `CHANGELOG.md` initialise avec `v0.0.0`
- [ ] `LICENSE` (a definir selon le choix de l'equipe)
- [ ] `.nvmrc` avec la version Node.js LTS

## Tests requis pour validation

### Tests unitaires

```
T-0.1  Le package @potobot/shared exporte correctement les constantes
T-0.2  Le package @potobot/shared exporte APP_NAME = "PotoBot"
T-0.3  Le package @potobot/shared exporte VERSION = "0.0.0"
```

### Tests d'integration backend

```
T-0.4  GET /api/health retourne 200 avec { status: "ok", version: "0.0.0" }
T-0.5  GET /api/health retourne un Content-Type application/json
T-0.6  GET /route-inexistante retourne 404
```

### Tests frontend

```
T-0.7  L'app mobile se monte sans erreur
T-0.8  L'ecran par defaut affiche "PotoBot" quelque part
T-0.9  Les polices Baloo2 et Nunito sont chargees
```

### Tests CI/CD

```
T-0.10  Le workflow CI s'execute sans erreur sur une PR
T-0.11  Le lint passe sur l'ensemble du code
T-0.12  Le build API compile sans erreur
T-0.13  Le build mobile (web) compile sans erreur
```

### Tests de structure

```
T-0.14  La commande `turbo run build` fonctionne depuis la racine
T-0.15  La commande `turbo run test` fonctionne depuis la racine
T-0.16  La commande `turbo run lint` fonctionne depuis la racine
```

## Criteres d'acceptation

- [ ] Le monorepo Turborepo est fonctionnel avec toutes les apps et packages
- [ ] `turbo run build` compile tout sans erreur
- [ ] `turbo run test` execute tous les tests et ils passent
- [ ] `turbo run lint` ne retourne aucune erreur
- [ ] La CI GitHub Actions est verte
- [ ] Le tag `v0.0.0` est cree et pousse
- [ ] Le README est complet et permet a un nouveau developpeur de demarrer

## Definition of Done

1. Tous les tests ci-dessus passent
2. La CI est verte
3. Le code est merge dans `develop`
4. Le tag `v0.0.0` est cree
5. La Release GitHub `v0.0.0` est publiee avec le changelog
