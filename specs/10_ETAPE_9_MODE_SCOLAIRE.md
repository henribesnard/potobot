# Etape 9 - Mode Scolaire & Portail Enseignant

**Version : v0.9.0**
**Branche : `feature/etape-9-mode-scolaire`**
**Prerequis : v0.8.0**

## Objectif

Implementer le mode scolaire complet : portail enseignant avec gestion de classe, mode synchronise, rapports de progression, evaluations automatiques, et export PDF. A la fin de cette etape, PotoBot peut etre deploye dans une ecole avec un suivi pedagogique complet.

## Livrables

### 9.1 - Modeles de donnees scolaires

- [ ] Modele `School` :
  ```prisma
  model School {
    id            String   @id @default(cuid())
    name          String
    code          String   @unique // Code d'activation
    address       String?
    city          String?
    country       String   @default("FR")
    licenseType   String   // "class" | "school" | "academic"
    licenseExpiry DateTime
    maxClasses    Int      @default(1)
    createdAt     DateTime @default(now())
    classes       Class[]
  }
  ```
- [ ] Modele `Class` :
  ```prisma
  model Class {
    id          String   @id @default(cuid())
    schoolId    String
    school      School   @relation(fields: [schoolId], references: [id])
    name        String   // "CE1 - Mme Dupont"
    gradeLevel  String   // "CP", "CE1", "CE2", "CM1", "CM2"
    teacherId   String
    teacher     Teacher  @relation(fields: [teacherId], references: [id])
    students    StudentClass[]
    createdAt   DateTime @default(now())
  }
  ```
- [ ] Modele `Teacher` :
  ```prisma
  model Teacher {
    id           String   @id @default(cuid())
    email        String   @unique
    firstName    String
    lastName     String
    passwordHash String
    schoolId     String
    classes      Class[]
    createdAt    DateTime @default(now())
  }
  ```
- [ ] Modele `StudentClass` (liaison eleve-classe) :

  ```prisma
  model StudentClass {
    id        String @id @default(cuid())
    userId    String
    classId   String
    user      User   @relation(fields: [userId], references: [id])
    class     Class  @relation(fields: [classId], references: [id])

    @@unique([userId, classId])
  }
  ```

- [ ] Migration de base de donnees

### 9.2 - Authentification enseignant

- [ ] Endpoint `POST /api/auth/teacher/register` :
  - Body : `{ email, password, firstName, lastName, schoolCode }`
  - Verifie le code ecole, cree le compte enseignant
- [ ] Endpoint `POST /api/auth/teacher/login` :
  - Body : `{ email, password }`
  - Retourne un token avec role "teacher"
- [ ] Middleware `TeacherGuard` pour proteger les routes enseignant
- [ ] Les enseignants utilisent un login classique (email + mot de passe) contrairement aux enfants

### 9.3 - API Portail Enseignant

- [ ] **Gestion de classe** :
  - `POST /api/teacher/classes` : creer une classe
  - `GET /api/teacher/classes` : lister ses classes
  - `GET /api/teacher/classes/:id` : details d'une classe
  - `POST /api/teacher/classes/:id/students` : ajouter un eleve (par username)
  - `DELETE /api/teacher/classes/:id/students/:userId` : retirer un eleve
  - `DELETE /api/teacher/classes/:id` : supprimer une classe

- [ ] **Tableau de bord de classe** :
  - `GET /api/teacher/classes/:id/dashboard` : vue globale de progression
    ```json
    {
      "classId": "...",
      "totalStudents": 25,
      "averageProgress": 45.2,
      "averageLevel": 12,
      "studentsBlocked": ["userId1", "userId2"],
      "progressByGalaxy": [
        { "galaxyId": 1, "averageCompletion": 78.5 },
        { "galaxyId": 2, "averageCompletion": 32.1 },
        { "galaxyId": 3, "averageCompletion": 0.0 }
      ],
      "competenceDistribution": {
        /* histogramme */
      }
    }
    ```
  - `GET /api/teacher/classes/:id/students` : progression detaillee de chaque eleve
  - `GET /api/teacher/classes/:id/alerts` : alertes (eleves bloques)

- [ ] **Assignation de missions** :
  - `POST /api/teacher/classes/:id/assign` : assigner une mission ou un defi
    ```json
    {
      "type": "mission" | "challenge",
      "galaxyId": 1,
      "planetId": 1,
      "missionId": 2,
      "targetStudents": ["all"] | ["userId1", "userId2"],
      "deadline": "2025-01-15T23:59:59Z"
    }
    ```
  - `GET /api/teacher/classes/:id/assignments` : lister les assignations

- [ ] **Mode classe synchronisee** :
  - `POST /api/teacher/classes/:id/sync/start` : demarrer une session synchronisee
  - `POST /api/teacher/classes/:id/sync/stop` : arreter la session
  - `GET /api/teacher/classes/:id/sync/status` : etat de la session
  - WebSocket : canal `/ws/class/:id` pour la synchronisation en temps reel
    - Evenement `mission:start` : tous les eleves voient la meme mission
    - Evenement `mission:progress` : progression en temps reel de chaque eleve
    - Evenement `mission:hint` : l'enseignant envoie un indice a toute la classe

- [ ] **Rapports et evaluations** :
  - `GET /api/teacher/classes/:id/report` : rapport de seance
  - `GET /api/teacher/students/:userId/report` : rapport individuel
  - `GET /api/teacher/students/:userId/portfolio` : portfolio de competences
  - `GET /api/teacher/classes/:id/export/pdf` : export PDF du rapport de classe
  - `GET /api/teacher/students/:userId/export/pdf` : export PDF du portfolio eleve

### 9.4 - Interface web du portail enseignant

> Le portail enseignant est une application web (pas mobile) accessible via navigateur. Il peut etre implemente comme une route separee dans l'app Expo web ou comme un sous-projet distinct.

- [ ] **Page de login enseignant** :
  - Formulaire email + mot de passe
  - Lien "Mot de passe oublie"
  - Bouton "Creer un compte" (avec code ecole)

- [ ] **Dashboard de classe** :
  - Vue globale avec "thermometre de competences" par module
  - Graphe de progression de la classe (moyenne)
  - Liste des eleves avec leur niveau, XP et progression
  - Alertes : eleves bloques depuis plus de 2 seances
  - Filtre par galaxie / planete

- [ ] **Vue eleve individuelle** :
  - Progression detaillee par mission (etoiles, temps, aides utilisees)
  - Arbre de competences de l'eleve
  - Historique des sessions de jeu
  - Annotations : l'enseignant peut ajouter des notes textuelles

- [ ] **Panneau d'assignation** :
  - Selectionner une mission dans le curriculum
  - Choisir les destinataires (toute la classe / groupe / eleves individuels)
  - Definir une date limite optionnelle
  - Differentiation : missions differentes pour differents groupes

- [ ] **Mode presentation** :
  - Projeter PotoBot sur un ecran de classe
  - L'enseignant controle l'affichage (mode "pilote")
  - Vue de la mission en cours avec les reponses anonymisees de la classe

- [ ] **Generation de rapports** :
  - Rapport de seance : activites completees, temps passe, difficultes
  - Portfolio individuel : competences acquises, progression, points forts
  - Alignement CRCN : mapping des competences PotoBot vers le Cadre de Reference
  - Export PDF avec mise en page professionnelle (logo ecole, date, enseignant)

### 9.5 - Fonctionnalites eleve en mode scolaire

- [ ] Activation du mode scolaire par code etablissement :
  - L'enfant entre le code dans les parametres
  - Ou l'enseignant ajoute l'eleve a la classe
- [ ] Differences avec le mode grand public :
  - Classement de classe visible (active par l'enseignant)
  - Defis de classe (lances par l'enseignant)
  - Mode clair par defaut (adaptee a l'ecran de classe)
  - Notifications de mission assignee
- [ ] WebSocket client pour le mode synchronise :
  - Reception des evenements `mission:start`
  - Envoi de la progression en temps reel
  - Reception des indices de l'enseignant

### 9.6 - Gestion des licences

- [ ] Verification de licence a la connexion enseignant
- [ ] Types de licence :
  - **Classe** (149 EUR/an) : 1 classe, max 35 eleves
  - **Etablissement** (990 EUR/an) : classes illimitees, dashboard direction
  - **Academique** : tarif sur devis, multi-etablissements
- [ ] Ecran de gestion de licence dans le portail
- [ ] Alerte 30 jours avant expiration
- [ ] Mode degrade apres expiration (lecture seule, pas de nouvelles missions)

## Tests requis pour validation

### Tests unitaires - Modeles

```
T-9.1   Un enseignant peut creer une classe avec un code ecole valide
T-9.2   Un enseignant ne peut pas creer une classe avec un code invalide
T-9.3   Un eleve peut etre ajoute a une classe
T-9.4   Un eleve ne peut pas etre dans la meme classe deux fois
T-9.5   La suppression d'une classe ne supprime pas les comptes eleves
T-9.6   Le nombre max de classes est respecte selon la licence
```

### Tests d'integration - API enseignant

```
T-9.7   POST /api/auth/teacher/register cree un compte enseignant
T-9.8   POST /api/auth/teacher/register rejette un code ecole invalide
T-9.9   POST /api/auth/teacher/login retourne un token teacher
T-9.10  GET /api/teacher/classes retourne les classes de l'enseignant
T-9.11  POST /api/teacher/classes cree une nouvelle classe
T-9.12  POST /api/teacher/classes/:id/students ajoute un eleve
T-9.13  GET /api/teacher/classes/:id/dashboard retourne les stats correctes
T-9.14  GET /api/teacher/classes/:id/alerts identifie les eleves bloques
T-9.15  POST /api/teacher/classes/:id/assign assigne une mission
T-9.16  GET /api/teacher/classes/:id/assignments retourne les assignations
T-9.17  Un eleve recoit la notification de mission assignee
T-9.18  GET /api/teacher/students/:id/report retourne le rapport individuel
T-9.19  GET /api/teacher/classes/:id/export/pdf retourne un PDF valide
T-9.20  GET /api/teacher/students/:id/export/pdf retourne un PDF valide
```

### Tests du mode synchronise

```
T-9.21  POST sync/start cree une session WebSocket
T-9.22  Les eleves connectes recoivent l'evenement mission:start
T-9.23  La progression des eleves est visible en temps reel
T-9.24  L'enseignant peut envoyer un indice a toute la classe
T-9.25  POST sync/stop ferme la session correctement
T-9.26  Un eleve deconnecte peut se reconnecter a la session
T-9.27  La session se ferme automatiquement apres 2h d'inactivite
```

### Tests du portail web

```
T-9.28  Le login enseignant fonctionne
T-9.29  Le dashboard affiche le thermometre de competences
T-9.30  Le dashboard affiche les alertes d'eleves bloques
T-9.31  La vue eleve montre la progression detaillee
T-9.32  L'enseignant peut ajouter une annotation
T-9.33  L'assignation differenciee fonctionne (groupes d'eleves)
T-9.34  Le mode presentation projette la mission en cours
T-9.35  Le rapport de seance est genere correctement
T-9.36  L'export PDF est telechargeable et lisible
T-9.37  L'alignement CRCN est correct pour chaque competence
```

### Tests des licences

```
T-9.38  Une licence classe permet 1 classe et 35 eleves max
T-9.39  Une licence etablissement permet des classes illimitees
T-9.40  L'alerte d'expiration s'affiche a 30 jours
T-9.41  Le mode degrade s'active apres expiration
T-9.42  Un code ecole ne peut pas etre utilise deux fois
```

### Tests de securite scolaire

```
T-9.43  Un enseignant ne voit que ses propres classes
T-9.44  Un enseignant ne peut pas acceder aux donnees d'une autre ecole
T-9.45  Les donnees des eleves sont anonymisees dans les comparaisons
T-9.46  Un eleve ne peut pas acceder au portail enseignant
T-9.47  Les WebSockets sont authentifies (pas d'ecoute sans token)
```

## Criteres d'acceptation

- [ ] Le portail enseignant est fonctionnel et intuitif
- [ ] La gestion de classe couvre tous les cas d'usage
- [ ] Le mode synchronise fonctionne en temps reel (latence < 500ms)
- [ ] Les rapports sont professionnels et alignes CRCN
- [ ] L'export PDF est de qualite suffisante pour les bulletins
- [ ] Les licences sont correctement gerees
- [ ] La securite empeche l'acces inter-ecoles
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 47 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.9.0`
