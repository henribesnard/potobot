# Etape 10 - Securite, RGPD/COPPA, Performance & Polish -> v1.0.0

**Version : v0.10.0 puis v1.0.0**
**Branche : `feature/etape-10-securite-polish`**
**Prerequis : v0.9.0**

## Objectif

Finaliser l'application avec un audit de securite complet, la conformite RGPD/COPPA, l'optimisation des performances, le polish UX/UI, et les tests end-to-end. A la fin de cette etape, PotoBot est pret pour une release publique (v1.0.0).

## Livrables

### 10.1 - Conformite RGPD

- [ ] **Consentement parental renforcee** :
  - Flux de verification d'age au premier lancement
  - Email de consentement parental avec lien unique signe (JWT)
  - Le lien expire apres 72h
  - Sans consentement : mode limite (pas de sauvegarde cloud, pas de partage)
  - Dashboard parent : voir les donnees de l'enfant, modifier, supprimer

- [ ] **Minimisation des donnees** :
  - Audit de toutes les donnees collectees vs necessaires
  - Suppression des champs inutiles dans les modeles
  - Les analytics sont anonymisees (pas d'identifiant personnel)
  - Pas de tracking publicitaire (aucune SDK de pub)

- [ ] **Droit a l'effacement** :
  - Endpoint `DELETE /api/users/me` supprime TOUTES les donnees :
    - Profil, progression, achievements, inventaire
    - Modeles ML entraines localement
    - Enregistrements vocaux
    - Projets et labyrinthes sauvegardes
  - Confirmation par email au parent
  - Les donnees sont supprimees sous 30 jours maximum
  - Les donnees anonymisees/aggregees sont conservees (stats globales)

- [ ] **Droit a la portabilite** :
  - Endpoint `GET /api/users/me/export` retourne un ZIP avec :
    - Fichier JSON de toutes les donnees personnelles
    - Images des projets
    - Format lisible et documente

- [ ] **Politique de confidentialite** :
  - Page accessible dans l'app et sur le web
  - Version enfant (langage simple + illustrations)
  - Version parent/enseignant (version juridique complete)
  - Disponible en francais et anglais

- [ ] **Gestion des enregistrements vocaux** :
  - Chiffrement AES-256 au repos
  - Suppression automatique apres 90 jours si non confirmes
  - Le parent peut supprimer a tout moment
  - Stockage en UE exclusivement

### 10.2 - Conformite COPPA (US)

- [ ] Verification d'age conforme COPPA (< 13 ans)
- [ ] Consentement parental verifiable (email avec confirmation)
- [ ] Aucune collecte de donnees personnelles sans consentement
- [ ] Pas de publicite ciblee ni de tracking
- [ ] Pas de communication directe avec l'enfant (pas de chat, pas de messaging)
- [ ] L'enfant ne peut pas partager d'informations personnelles publiquement
- [ ] Revue juridique de la conformite COPPA

### 10.3 - Securite applicative

- [ ] **Authentification et autorisation** :
  - Tokens JWT avec expiration courte (15 min access, 7 jours refresh)
  - Refresh token rotation (un refresh token ne peut etre utilise qu'une fois)
  - Revocation de tous les tokens (logout global)
  - Rate limiting strict sur les endpoints d'auth :
    - Login : 5 tentatives / minute
    - Register : 3 tentatives / heure
    - Refresh : 10 / minute

- [ ] **Protection des donnees** :
  - Chiffrement en transit : TLS 1.3 obligatoire
  - Chiffrement au repos : AES-256 pour les donnees sensibles
  - Hashing des mots de passe enseignant : bcrypt (cost = 12)
  - Pas de donnees sensibles dans les logs
  - Sanitization de toutes les entrees utilisateur

- [ ] **Headers de securite** :
  - `Strict-Transport-Security` (HSTS)
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Content-Security-Policy` restrictive
  - `Referrer-Policy: no-referrer`
  - CORS configure strictement (origines autorisees seulement)

- [ ] **Protection contre les attaques courantes** :
  - XSS : sanitization + CSP
  - CSRF : tokens CSRF pour les formulaires web
  - SQL Injection : requetes parametrees (Prisma)
  - NoSQL Injection : validation des types
  - Command Injection : pas d'execution de commandes utilisateur
  - File Upload : validation MIME type, taille max, antivirus

- [ ] **Audit de securite** :
  - Scan de dependances (npm audit, Snyk)
  - Scan OWASP ZAP automatise
  - Penetration testing (prevu avant lancement)
  - Rapport de securite documente

### 10.4 - Optimisation des performances

- [ ] **Frontend** :
  - Lazy loading des ecrans (code splitting par route)
  - Images optimisees : WebP, tailles adaptatives, cache
  - Animations Lottie optimisees (< 50KB par animation)
  - Memo/useMemo/useCallback sur les composants lourds
  - FlatList avec virtualisation pour les longues listes
  - Preload des assets de la prochaine mission
  - Budget de performance : TTI < 3s, FPS >= 55

- [ ] **Backend** :
  - Indexation DB optimisee pour les requetes frequentes
  - Cache Redis pour les donnees de progression (TTL 5 min)
  - Pagination sur tous les endpoints de liste
  - Compression gzip sur les reponses
  - Connection pooling PostgreSQL
  - Budget : latence p95 < 200ms

- [ ] **ML cote client** :
  - Modeles TensorFlow.js optimises (quantisation INT8)
  - Chargement progressif des modeles
  - Inference < 2s sur appareil moyen (iPhone SE / Samsung A52)
  - Cache des modeles entraines localement

- [ ] **Compatibilite** :
  - iOS 14+ / Android 8+ (API 26)
  - Ecrans : 320px a 428px largeur (mobile), tablette (768px+)
  - Mode hors-ligne : les missions de la Galaxie 1 jouables sans connexion
  - Synchronisation au retour en ligne

### 10.5 - Polish UX/UI

- [ ] **Animations finales** :
  - Remplacer tous les placeholders Lottie par les animations finales
  - Transitions fluides entre les ecrans (shared element transitions)
  - Micro-interactions : feedback haptique sur les boutons
  - Animation de lancement de l'app (splash anime)

- [ ] **Audio et voix** :
  - Voix off pour toutes les instructions de mission
  - Musique de fond legere (desactivable)
  - Sons de feedback : succes, erreur, gain d'XP, montee de niveau
  - Volume ajustable dans les parametres

- [ ] **Accessibilite** :
  - VoiceOver (iOS) et TalkBack (Android) fonctionnels
  - Sous-titres sur toutes les voix off
  - Mode daltonien (palette alternative)
  - Taille de texte ajustable
  - Aucun contenu clignotant (epilepsie)
  - Conformite WCAG 2.1 niveau AA

- [ ] **Ecran de parametres** :
  - Volume musique / effets / voix
  - Mode clair / sombre
  - Mode daltonien
  - Taille du texte
  - Langue (FR pour v1.0, EN prevu pour v1.1)
  - Gestion du consentement parental
  - Supprimer le compte
  - A propos / mentions legales / politique de confidentialite

### 10.6 - Tests End-to-End (E2E)

- [ ] Suite de tests E2E avec Detox (iOS + Android) :
  - Flux complet onboarding -> premiere mission -> completion
  - Flux complet Galaxie 1 (automated playthrough)
  - Flux enseignant : login -> creer classe -> ajouter eleve -> voir progression
  - Flux de suppression de compte
  - Flux de consentement parental

### 10.7 - Preparation au lancement

- [ ] **CHANGELOG** complet pour v1.0.0
- [ ] **Documentation** :
  - Guide de demarrage pour les developpeurs
  - Documentation API complete (Swagger)
  - Guide enseignant (PDF)
  - FAQ parents
- [ ] **App Store / Play Store** :
  - Fiche de l'application (titre, description, screenshots, video)
  - Rating : 4+ (App Store) / Everyone (Play Store)
  - Politique de confidentialite liee
  - Build de production signee
- [ ] **Infrastructure de production** :
  - Hebergement UE (AWS eu-west-3 Paris ou equivalent)
  - CDN pour les assets statiques
  - Monitoring : Sentry pour les erreurs, metriques custom
  - Alerting : notification equipe si erreur critique
  - Backup automatique de la DB (quotidien, retention 30 jours)
  - Plan de scalabilite documente

## Tests requis pour validation

### Tests RGPD

```
T-10.1   Le flux de consentement parental envoie un email
T-10.2   Le lien de consentement expire apres 72h
T-10.3   Sans consentement, le mode limite est actif
T-10.4   DELETE /api/users/me supprime toutes les donnees personnelles
T-10.5   DELETE /api/users/me conserve les donnees anonymisees
T-10.6   GET /api/users/me/export retourne un ZIP valide
T-10.7   Le ZIP contient un JSON lisible avec toutes les donnees
T-10.8   La politique de confidentialite est accessible dans l'app
T-10.9   Les enregistrements vocaux sont chiffres au repos
T-10.10  Les enregistrements non confirmes sont supprimes apres 90 jours
```

### Tests COPPA

```
T-10.11  La verification d'age detecte les < 13 ans
T-10.12  Aucune donnee personnelle n'est collectee sans consentement
T-10.13  L'enfant ne peut pas partager d'informations personnelles
T-10.14  Pas de publicite dans l'application
T-10.15  Pas de tracking tiers (verifier les SDK)
```

### Tests de securite

```
T-10.16  Les tokens JWT expirent apres 15 minutes
T-10.17  Le refresh token rotation fonctionne (ancien token invalide)
T-10.18  Le rate limiting bloque apres 5 login en 1 minute
T-10.19  TLS 1.3 est enforce (pas de TLS 1.1/1.2)
T-10.20  Les headers de securite sont tous presents
T-10.21  Les entrees utilisateur sont sanitizees (test XSS)
T-10.22  Prisma previent les SQL injections (test avec payload malicieux)
T-10.23  Les mots de passe enseignant sont hashes (bcrypt)
T-10.24  Aucune donnee sensible dans les logs (grep token/password)
T-10.25  npm audit ne retourne aucune vulnerabilite critique/haute
T-10.26  CORS rejette les origines non autorisees
T-10.27  Le file upload valide le MIME type et la taille
```

### Tests de performance

```
T-10.28  TTI (Time to Interactive) < 3s sur appareil moyen
T-10.29  FPS >= 55 pendant les animations de mission
T-10.30  Latence API p95 < 200ms
T-10.31  La taille du bundle mobile < 50MB
T-10.32  Les animations Lottie < 50KB chacune
T-10.33  L'inference ML < 2s sur appareil moyen
T-10.34  Le mode hors-ligne fonctionne pour la Galaxie 1
T-10.35  La synchronisation au retour en ligne fonctionne
```

### Tests d'accessibilite

```
T-10.36  VoiceOver lit correctement les elements interactifs
T-10.37  TalkBack lit correctement les elements interactifs
T-10.38  Tous les contrastes respectent WCAG AA (4.5:1)
T-10.39  Les sous-titres sont synchronises avec la voix off
T-10.40  Le mode daltonien est distinguable
T-10.41  Aucun contenu ne clignote a plus de 3Hz
```

### Tests End-to-End

```
T-10.42  E2E : onboarding complet -> premiere mission -> completion
T-10.43  E2E : parcours Galaxie 1 complet (toutes les missions)
T-10.44  E2E : flux enseignant (login -> classe -> eleve -> rapport)
T-10.45  E2E : suppression de compte (toutes les donnees effacees)
T-10.46  E2E : consentement parental (email -> lien -> activation)
T-10.47  E2E : mode hors-ligne -> retour en ligne -> sync
T-10.48  E2E : montee de niveau (XP -> animation -> nouveau titre)
```

### Tests de regression globale

```
T-10.49  Toutes les 40 missions sont jouables de bout en bout
T-10.50  Tous les achievements se declenchent correctement
T-10.51  Le streak fonctionne sur 7 jours consecutifs (simule)
T-10.52  L'export PDF enseignant est correct
T-10.53  La personnalisation du PotoBot persiste entre les sessions
T-10.54  Les 59 items de personnalisation sont deblocables
T-10.55  Le classement de classe est correct et anonymise
```

## Criteres d'acceptation

- [ ] Conformite RGPD validee par revue juridique
- [ ] Conformite COPPA validee
- [ ] Aucune vulnerabilite critique ou haute dans l'audit de securite
- [ ] Performances dans les budgets definis (TTI, FPS, latence)
- [ ] Accessibilite WCAG 2.1 AA validee
- [ ] Tous les tests E2E passent sur iOS et Android
- [ ] L'app est prete pour soumission App Store / Play Store
- [ ] La documentation est complete
- [ ] L'infrastructure de production est deployee et monitoree

## Definition of Done

1. 55 tests passent
2. Couverture globale >= 80% sur l'ensemble du projet
3. CI verte
4. Merge dans `develop`, tag `v0.10.0`
5. Merge `develop` dans `main`
6. **Tag `v1.0.0` cree et pousse**
7. Release GitHub `v1.0.0` publiee
8. Celebration !
