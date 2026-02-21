# Changelog

Toutes les modifications notables de ce projet seront documentees dans ce fichier.

Le format est base sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et ce projet adhere au [Semantic Versioning](https://semver.org/lang/fr/).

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
