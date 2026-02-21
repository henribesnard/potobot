# PotoBot - Plan d'Implementation

> **"Eduque ton compagnon"** - La premiere application qui apprend le vrai codage et l'IA aux enfants des 6 ans.

## Depot distant

```
https://github.com/henribesnard/potobot.git
```

## Strategie de versionnement

Chaque etape correspond a une version Git taguee. L'implementation est complete quand toutes les etapes sont validees, soit la version `v1.0.0`.

| Etape | Version | Titre                                      | Fichier spec                  |
| ----- | ------- | ------------------------------------------ | ----------------------------- |
| 0     | v0.0.0  | Ossature du projet & infrastructure        | `01_ETAPE_0_OSSATURE.md`      |
| 1     | v0.1.0  | Backend core (API, BDD, Auth)              | `02_ETAPE_1_BACKEND.md`       |
| 2     | v0.2.0  | Design system & app shell frontend         | `03_ETAPE_2_DESIGN_SYSTEM.md` |
| 3     | v0.3.0  | Onboarding & creation de profil            | `04_ETAPE_3_ONBOARDING.md`    |
| 4     | v0.4.0  | Dashboard, navigation & carte du parcours  | `05_ETAPE_4_DASHBOARD.md`     |
| 5     | v0.5.0  | Moteur de missions & Galaxie 1 (Algo)      | `06_ETAPE_5_GALAXIE_1.md`     |
| 6     | v0.6.0  | Galaxie 2 - Machine Learning               | `07_ETAPE_6_GALAXIE_2.md`     |
| 7     | v0.7.0  | Galaxie 3 - Reinforcement Learning         | `08_ETAPE_7_GALAXIE_3.md`     |
| 8     | v0.8.0  | Gamification & systeme de progression      | `09_ETAPE_8_GAMIFICATION.md`  |
| 9     | v0.9.0  | Mode scolaire & portail enseignant         | `10_ETAPE_9_MODE_SCOLAIRE.md` |
| 10    | v0.10.0 | Securite, RGPD/COPPA, polish -> **v1.0.0** | `11_ETAPE_10_SECURITE.md`     |

## Stack technique retenu

| Couche          | Technologie                                 |
| --------------- | ------------------------------------------- |
| Frontend        | React Native + Expo (iOS / Android / Web)   |
| Animations      | Lottie + Reanimated 3                       |
| Backend         | NestJS (Node.js / TypeScript)               |
| Base de donnees | PostgreSQL + Redis                          |
| ORM             | Prisma                                      |
| Stockage medias | AWS S3 / Cloudflare R2                      |
| ML embarque     | TensorFlow.js (inference client)            |
| Auth            | Supabase Auth (COPPA/RGPD)                  |
| CI/CD           | GitHub Actions                              |
| Tests           | Jest + React Native Testing Library + Detox |
| Monorepo        | Turborepo                                   |

## Architecture monorepo

```
potobot/
  apps/
    mobile/          # App React Native (Expo)
    api/             # Backend NestJS
  packages/
    shared/          # Types, constantes, utilitaires partages
    ui/              # Composants UI partages (design system)
    ml-engine/       # Moteur ML (TensorFlow.js)
    mission-engine/  # Moteur d'execution des missions
  specs/             # Ce dossier - specifications par etape
  .github/
    workflows/       # CI/CD GitHub Actions
```

## Workflow Git

- Branche `main` : production, ne recoit que des merges de `develop`
- Branche `develop` : integration, branche principale de dev
- Branches `feature/etape-X-description` : branches de feature par etape
- A la fin de chaque etape : merge dans `develop`, tag de version
- Pour v1.0.0 : merge `develop` dans `main`, tag `v1.0.0`

## Criteres de validation d'une etape

Chaque etape est consideree comme terminee quand :

1. **Tous les tests passent** (unitaires, integration, E2E si applicable)
2. **La couverture de code est >= 80%** pour le code nouveau
3. **Le linting passe** sans erreur
4. **La CI/CD est verte** sur GitHub Actions
5. **Le tag de version est cree** et pousse sur le depot distant
6. **Le CHANGELOG est mis a jour** avec les changements de l'etape
