# PotoBot

**Eduque ton compagnon** - La premiere application qui apprend le vrai codage et l'IA aux enfants des 6 ans.

## A propos

PotoBot est une application educative qui enseigne simultanement la logique algorithmique (code classique) ET les principes du Machine Learning et du Reinforcement Learning, le tout adapte aux enfants a partir de 6 ans.

## Architecture

Ce projet est organise en monorepo avec [Turborepo](https://turbo.build/).

```
potobot/
  apps/
    mobile/           # Application React Native (Expo)
    api/              # Backend NestJS
  packages/
    shared/           # Types et constantes partages
    ui/               # Composants UI (design system)
    ml-engine/        # Moteur ML (TensorFlow.js)
    mission-engine/   # Moteur d'execution des missions
```

## Prerequis

- Node.js >= 22
- npm >= 11

## Installation

```bash
# Cloner le depot
git clone https://github.com/henribesnard/potobot.git
cd potobot

# Installer les dependances
npm install
```

## Configuration

```bash
# API (exemple)
cp apps/api/.env.example apps/api/.env
```

Variables importantes cote API:

- `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_PARENT_CONSENT_SECRET`
- `VOICE_ENCRYPTION_KEY` (cle AES-256)
- `CORS_ORIGINS`
- `APP_PUBLIC_URL`

## Developpement

```bash
# Lancer tout en mode dev
npx turbo run dev

# Lancer uniquement le backend
npm run dev --workspace=@potobot/api

# Lancer uniquement l'app mobile
npm run dev --workspace=@potobot/mobile
```

## Commandes utiles

```bash
# Build de tous les packages et apps
npx turbo run build

# Lancer tous les tests
npx turbo run test

# Lancer le linting
npx turbo run lint

# Formater le code
npm run format
```

## Stack technique

| Couche          | Technologie         |
| --------------- | ------------------- |
| Frontend        | React Native + Expo |
| Backend         | NestJS (TypeScript) |
| Base de donnees | PostgreSQL + Redis  |
| ORM             | Prisma              |
| ML embarque     | TensorFlow.js       |
| CI/CD           | GitHub Actions      |
| Monorepo        | Turborepo           |

## Licence

MIT
