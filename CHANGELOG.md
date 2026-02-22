# Changelog

Toutes les modifications notables de ce projet seront documentees dans ce fichier.

Le format est base sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et ce projet adhere au [Semantic Versioning](https://semver.org/lang/fr/).

## [v0.2.0] - 2026-02-22

### Ajoute

- Design system complet dans `@potobot/ui` :
  - Tokens de design : couleurs, typographie (Baloo2/Nunito), spacing, shadows, animations
  - ThemeProvider avec support dark/light mode
  - 11 composants atomiques : PotoText, PotoButton, PotoCard, PotoAvatar, PotoIcon (SVG), PotoProgressBar, PotoStarRating, PotoBadge, PotoModal, PotoInput, PotoLoader
  - 6 composants composes : MissionCard, PlanetNode, GalaxyHeader, XpBar, StreakIndicator, PotoBotDisplay
- Migration vers expo-router avec navigation par fichiers :
  - Bottom Tab Bar avec 4 onglets (Accueil, Aventure, Mes Projets, Profil)
  - Ecrans auth (login, register) en placeholder
  - Routes imbriquees pour l'aventure (galaxies/planetes/missions)
  - Metro config pour resolution monorepo
- 6 animations Lottie placeholder (idle, happy, sad, thinking, stars, xp-gain)
- 44 tests UI (composants, theme, accessibilite) - T-2.1 a T-2.47
- 7 tests navigation - T-2.30 a T-2.36
- Job CI `test-ui` dans GitHub Actions

## [v0.1.0] - 2026-02-21

### Ajoute

- Docker Compose avec PostgreSQL 16 et Redis 7
- Schema Prisma avec 5 modeles (User, Profile, Progression, Achievement, UserAchievement)
- Migration initiale et seed de donnees de test
- Module Auth : register, login, refresh, parent-consent (JWT custom)
- Module Users : GET/PATCH/DELETE /me, progressions, achievements (RGPD)
- Module Progression : start/complete mission, summary avec calcul XP/stars/streak
- Rate limiting avec @nestjs/throttler
- CORS et documentation Swagger avec Bearer auth
- 55 tests (unitaires, integration, DB, securite) - T-1.1 a T-1.43

## [v0.0.0] - 2025-02-21

### Ajoute

- Initialisation du monorepo Turborepo
- App backend NestJS avec endpoint health-check (`GET /api/health`)
- App mobile Expo (React Native) avec ecran de demarrage
- Package `@potobot/shared` avec constantes de base (APP_NAME, VERSION)
- Package `@potobot/ui` avec composant PotoText placeholder
- Packages placeholder `@potobot/ml-engine` et `@potobot/mission-engine`
- Configuration ESLint, Prettier, Husky + lint-staged
- CI/CD GitHub Actions (lint, test, build)
- Workflow de release automatique sur tag
- Tests unitaires et d'integration (T-0.1 a T-0.9)
