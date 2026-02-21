# Etape 5 - Moteur de Missions & Galaxie 1 (Algorithmes et Logique)

**Version : v0.5.0**
**Branche : `feature/etape-5-galaxie-1`**
**Prerequis : v0.4.0**

## Objectif

Construire le moteur d'execution des missions (framework reutilisable pour toutes les galaxies) et implementer les 16 activites de la Galaxie 1 "La Mecanique du Monde" (4 planetes x 3 missions + 1 projet). A la fin de cette etape, un enfant peut jouer a toutes les missions de la Galaxie 1, gagner des etoiles et progresser.

## Livrables

### 5.1 - Moteur de missions (`packages/mission-engine/`)

Le moteur de missions est le framework generique qui execute les differents types de missions. Il est concu pour etre extensible aux Galaxies 2 et 3.

- [ ] Architecture du moteur :

  ```typescript
  // Types de blocs d'interaction
  type BlockType =
    | 'drag-and-drop' // Glisser-deposer des blocs
    | 'grid-movement' // Deplacement sur grille
    | 'sequence-builder' // Construction de sequence
    | 'condition-builder' // Construction de conditions if/else
    | 'loop-builder' // Construction de boucles
    | 'variable-manager' // Gestion de variables
    | 'free-form'; // Projet libre

  // Definition d'une mission executable
  interface MissionDefinition {
    id: string;
    type: BlockType;
    instructions: string[]; // Instructions vocales/textuelles
    initialState: any; // Etat initial de la scene
    validationRules: ValidationRule[]; // Regles de validation
    hints: Hint[]; // Bulles d'aide progressives
    maxScore: number;
    starThresholds: [number, number, number]; // Score pour 1, 2, 3 etoiles
  }

  // Moteur d'execution
  class MissionEngine {
    load(definition: MissionDefinition): void;
    getState(): MissionState;
    executeAction(action: UserAction): MissionState;
    validate(): ValidationResult;
    getHint(level: number): Hint;
    getScore(): ScoreResult;
  }
  ```

- [ ] Systeme de validation generique :
  - Valide l'ordre des blocs (pour les sequences)
  - Valide la logique conditionnelle (pour les if/else)
  - Valide les boucles (nombre d'iterations, condition d'arret)
  - Valide les variables (nommage, valeur attendue)
  - Retourne un feedback detaille (ce qui est correct / incorrect)

- [ ] Systeme d'aide progressive :
  - Niveau 0 : pas d'aide (score max)
  - Niveau 1 : indice textuel vague (score -10%)
  - Niveau 2 : indice visuel (le bon element clignote) (score -25%)
  - Niveau 3 : solution montree pas a pas (score -50%)
  - L'aide est proposee apres N secondes d'inactivite ou N erreurs

- [ ] Systeme de scoring :
  - Score de base = 100
  - Malus par erreur : -5
  - Malus par aide utilisee : -10% / -25% / -50%
  - Bonus de rapidite : +10 si termine en moins de la moitie du temps
  - Conversion en etoiles : 80+ = 3 etoiles, 50+ = 2 etoiles, 1+ = 1 etoile

- [ ] Systeme de feedback visuel :
  - Succes : PotoBot fait une danse + confettis + son joyeux
  - Erreur : PotoBot fait une grimace + vibration douce + son doux
  - Completion : animation de gain d'etoiles + XP

### 5.2 - Composants d'interaction

- [ ] `<DragDropZone>` : zone de glisser-deposer avec snap et feedback haptique
- [ ] `<GridWorld>` : grille 2D avec PotoBot deplacable et obstacles
- [ ] `<SequenceTimeline>` : timeline verticale pour ordonner des actions
- [ ] `<ConditionBuilder>` : constructeur visuel de "Si... alors... sinon..."
  - Bloc "Si" avec slot pour la condition (drag-drop)
  - Bloc "Alors" avec slot pour l'action
  - Bloc "Sinon" avec slot pour l'action alternative
- [ ] `<LoopBuilder>` : constructeur visuel de boucles
  - Roue de boucle "Repete N fois"
  - Boucle "Tant que..." avec condition
  - Visualisation du deroulement de la boucle
- [ ] `<VariableBox>` : representation visuelle d'une variable
  - Boite avec un nom et une valeur modifiable
  - Animation quand la valeur change
- [ ] `<CodeBlockPalette>` : palette de blocs disponibles a glisser
- [ ] `<ExecutionVisualizer>` : visualiseur d'execution pas a pas
  - Surligne le bloc en cours d'execution
  - Montre l'effet sur PotoBot/la scene

### 5.3 - Planete 1.1 : Les Ordres (Sequence)

#### Mission 1 : "Reveille PotoBot"

- [ ] Scene : chambre de PotoBot le matin
- [ ] Blocs disponibles : "Se lever", "Se laver", "Manger", "S'habiller", "Brosser les dents"
- [ ] Objectif : placer les actions dans le bon ordre sur la timeline
- [ ] Validation : l'ordre logique est respecte (se lever avant tout, manger apres se laver, etc.)
- [ ] Animation : PotoBot execute chaque action dans l'ordre choisi
- [ ] Si erreur : PotoBot essaie de manger couche (animation drole)

#### Mission 2 : "Guide PotoBot jusqu'a la porte"

- [ ] Scene : grille 5x5 avec PotoBot en bas-gauche, porte en haut-droite
- [ ] Blocs disponibles : fleches Haut, Bas, Gauche, Droite
- [ ] Objectif : placer 4+ fleches pour guider PotoBot vers la porte
- [ ] Obstacles : murs fixes sur la grille
- [ ] Validation : PotoBot atteint la porte sans traverser de mur
- [ ] Si erreur : PotoBot marche dans un mur (mimique rigolote, etoiles autour de la tete)

#### Mission 3 : "Fabrique une pizza"

- [ ] Scene : cuisine avec plan de travail
- [ ] Blocs disponibles : "Etaler la pate", "Mettre la sauce", "Mettre le fromage", "Ajouter les ingredients", "Enfourner", "Couper"
- [ ] Objectif : respecter l'ordre de fabrication (dependances entre etapes)
- [ ] Dependances : pate avant sauce, sauce avant fromage, tout avant enfourner, enfourner avant couper
- [ ] Animation : la pizza se construit visuellement a chaque etape
- [ ] Si erreur : resultat catastrophique anime (fromage sans pate, etc.)

#### Projet 1 : "Cree ta matinee parfaite"

- [ ] Mode libre : palette de 12+ blocs d'actions quotidiennes
- [ ] L'enfant construit sa propre sequence de 5 a 8 actions
- [ ] Bouton "Animer" : PotoBot execute la routine choisie
- [ ] Bouton "Partager" : genere une image/animation de la routine (sauvegarde locale)
- [ ] Pas de notion de "bonne reponse" -> validation = au moins 5 blocs places

### 5.4 - Planete 1.2 : Les Choix (Conditions)

#### Mission 1 : "La meteo de PotoBot"

- [ ] Scene : PotoBot devant sa maison, ciel changeant (soleil ou pluie)
- [ ] Constructeur de condition : "SI [pluie] ALORS [parapluie] SINON [lunettes]"
- [ ] 3 tests automatiques : soleil -> lunettes OK, pluie -> parapluie OK, neige (bonus) -> ?
- [ ] L'enfant relie visuellement les conditions aux consequences (lignes colorees)

#### Mission 2 : "Le gardien de la porte"

- [ ] Scene : porte avec serrure, PotoBot avec un trousseau
- [ ] Condition : "SI PotoBot a la cle rouge ALORS ouvrir SINON refuser"
- [ ] 3 scenarios testes : bonne cle, mauvaise cle, pas de cle
- [ ] Animation : porte qui s'ouvre / alarme qui sonne

#### Mission 3 : "Le tri du frigo"

- [ ] Scene : frigo avec aliments a trier
- [ ] Conditions imbriquees :
  - SI c'est un fruit -> bac a fruits
  - SINON SI c'est un legume -> bac a legumes
  - SINON -> poubelle
- [ ] 10 aliments a trier (3 fruits, 3 legumes, 4 autres)
- [ ] Score base sur le nombre de tris corrects

#### Projet 2 : "Mon robot gardien"

- [ ] Mode libre : l'enfant programme au moins 3 conditions
- [ ] Choix des "entrants" et des "actions" personnalises
- [ ] Test interactif : des visiteurs arrivent, le robot decide

### 5.5 - Planete 1.3 : Les Repetitions (Boucles)

#### Mission 1 : "La danse de PotoBot"

- [ ] Scene : scene de danse avec PotoBot
- [ ] Roue de boucle : l'enfant place des mouvements (bras, jambes, tete)
- [ ] Slider "Repete X fois" (1 a 10)
- [ ] PotoBot danse la choreographie en boucle
- [ ] Objectif : reproduire une danse donnee en utilisant la boucle (pas en dupliquant les blocs)

#### Mission 2 : "Planter le jardin"

- [ ] Scene : jardin avec 8 emplacements
- [ ] Sans boucle : il faudrait 8 blocs "planter"
- [ ] Avec boucle : 1 bloc "planter", repete 8 fois
- [ ] L'enfant decouvre l'avantage de la boucle (moins de blocs = plus elegant)
- [ ] Comparaison visuelle : solution sans boucle vs avec boucle

#### Mission 3 : "L'alarme infinie"

- [ ] Scene : PotoBot garde une maison, un voleur rode
- [ ] Boucle conditionnelle : "TANT QUE voleur present FAIRE sonner alarme"
- [ ] Le voleur apparait et disparait de facon aleatoire
- [ ] L'alarme doit sonner uniquement quand le voleur est la
- [ ] Introduction de la boucle "while" visuelle

#### Projet 3 : "Ma machine a patterns"

- [ ] Mode libre : l'enfant dessine un motif geometrique avec des boucles
- [ ] Blocs : formes (carre, cercle, triangle), couleurs, rotations
- [ ] Boucle pour repeter le motif N fois
- [ ] Resultat : un dessin geometrique colore (type mandala simplifie)

### 5.6 - Planete 1.4 : Les Variables (Memoire)

#### Mission 1 : "Le score de PotoBot"

- [ ] Scene : jeu de collecte de fruits
- [ ] Variable "Score" affichee en grand (boite avec etiquette)
- [ ] Chaque fruit ramasse -> Score = Score + 1
- [ ] L'enfant programme la regle "quand fruit touche, Score += 1"
- [ ] Compteur visuel qui s'incremente en temps reel

#### Mission 2 : "La reserve d'energie"

- [ ] Scene : PotoBot qui se deplace dans un monde
- [ ] Variable "Energie" (jauge visuelle)
- [ ] Regles : courir -> Energie -= 2, manger -> Energie += 5, dormir -> Energie += 10
- [ ] L'enfant programme les 3 regles
- [ ] Si Energie <= 0 : PotoBot s'endort (game over)

#### Mission 3 : "Le mot de passe secret"

- [ ] Scene : porte avec code a entrer
- [ ] Variable "MotDePasse" = valeur secrete definie par l'enfant
- [ ] Variable "Entree" = valeur saisie
- [ ] Condition : SI Entree == MotDePasse ALORS ouvrir SINON bloquer
- [ ] Combine variables + conditions (revision de la planete 1.2)

#### Projet 4 : "Mon mini-jeu de score"

- [ ] Mode libre : l'enfant cree un mini-jeu complet avec :
  - Une variable de score
  - Une boucle de jeu
  - Une condition de fin (score >= 10 par exemple)
- [ ] Template de base fourni, l'enfant personnalise les regles
- [ ] Le jeu est jouable et partageable

### 5.7 - Backend : endpoints de missions

- [ ] `GET /api/missions/:galaxyId/:planetId/:missionId` : retourne la definition de mission
- [ ] `POST /api/missions/submit` : soumet le resultat d'une mission
  ```json
  {
    "galaxyId": 1,
    "planetId": 1,
    "missionId": 1,
    "solution": {
      /* solution de l'enfant */
    },
    "timeSpent": 120,
    "hintsUsed": 1
  }
  ```
- [ ] `GET /api/missions/leaderboard/:missionId` : classement optionnel (mode scolaire)

## Tests requis pour validation

### Tests du moteur de missions

```
T-5.1   MissionEngine.load() charge une definition valide
T-5.2   MissionEngine.load() rejette une definition invalide
T-5.3   MissionEngine.executeAction() met a jour l'etat correctement
T-5.4   MissionEngine.validate() retourne succes pour une solution correcte
T-5.5   MissionEngine.validate() retourne echec avec feedback pour une solution incorrecte
T-5.6   MissionEngine.getHint(0) ne donne aucun indice
T-5.7   MissionEngine.getHint(1) donne un indice textuel
T-5.8   MissionEngine.getHint(2) donne un indice visuel
T-5.9   MissionEngine.getHint(3) donne la solution
T-5.10  MissionEngine.getScore() retourne 100 pour une solution parfaite sans aide
T-5.11  MissionEngine.getScore() retire 5 points par erreur
T-5.12  MissionEngine.getScore() applique le malus d'aide correctement
T-5.13  MissionEngine.getScore() ajoute le bonus de rapidite
T-5.14  Score >= 80 donne 3 etoiles
T-5.15  Score 50-79 donne 2 etoiles
T-5.16  Score 1-49 donne 1 etoile
T-5.17  Score 0 donne 0 etoile
```

### Tests des composants d'interaction

```
T-5.18  DragDropZone accepte un drop valide
T-5.19  DragDropZone rejette un drop dans une zone invalide
T-5.20  DragDropZone fournit un feedback haptique au drop
T-5.21  GridWorld affiche la grille avec PotoBot et obstacles
T-5.22  GridWorld deplace PotoBot selon les fleches
T-5.23  GridWorld detecte les collisions avec les murs
T-5.24  SequenceTimeline permet de reordonner les blocs
T-5.25  ConditionBuilder construit une structure SI/ALORS/SINON valide
T-5.26  ConditionBuilder supporte les conditions imbriquees
T-5.27  LoopBuilder construit une boucle "repete N fois"
T-5.28  LoopBuilder construit une boucle "tant que"
T-5.29  VariableBox affiche le nom et la valeur
T-5.30  VariableBox met a jour la valeur avec animation
T-5.31  ExecutionVisualizer surligne le bloc en cours
T-5.32  ExecutionVisualizer avance pas a pas
```

### Tests des missions - Planete 1.1 (Sequence)

```
T-5.33  Mission "Reveille PotoBot" : l'ordre correct est valide
T-5.34  Mission "Reveille PotoBot" : un ordre incorrect est rejete
T-5.35  Mission "Guide PotoBot" : un chemin valide est accepte
T-5.36  Mission "Guide PotoBot" : un chemin avec collision est rejete
T-5.37  Mission "Fabrique pizza" : les dependances sont respectees
T-5.38  Mission "Fabrique pizza" : une dependance violee est detectee
T-5.39  Projet "Matinee parfaite" : accepte 5+ blocs
T-5.40  Projet "Matinee parfaite" : rejette moins de 5 blocs
```

### Tests des missions - Planete 1.2 (Conditions)

```
T-5.41  Mission "Meteo" : SI pluie ALORS parapluie est correct
T-5.42  Mission "Meteo" : SI soleil ALORS lunettes est correct
T-5.43  Mission "Gardien" : bonne cle ouvre la porte
T-5.44  Mission "Gardien" : mauvaise cle refuse l'acces
T-5.45  Mission "Tri frigo" : fruit -> bac fruits est correct
T-5.46  Mission "Tri frigo" : legume -> bac legumes est correct
T-5.47  Mission "Tri frigo" : autre -> poubelle est correct
T-5.48  Projet "Robot gardien" : au moins 3 conditions sont creees
```

### Tests des missions - Planete 1.3 (Boucles)

```
T-5.49  Mission "Danse" : la boucle execute N repetitions
T-5.50  Mission "Danse" : la danse correspond au modele
T-5.51  Mission "Jardin" : boucle "repete 8 fois" plante 8 graines
T-5.52  Mission "Jardin" : solution sans boucle est acceptee mais score inferieur
T-5.53  Mission "Alarme" : boucle while fonctionne tant que condition vraie
T-5.54  Mission "Alarme" : la boucle s'arrete quand condition fausse
T-5.55  Projet "Patterns" : le motif se repete correctement
```

### Tests des missions - Planete 1.4 (Variables)

```
T-5.56  Mission "Score" : variable s'incremente a chaque fruit
T-5.57  Mission "Score" : score final correspond au nombre de fruits
T-5.58  Mission "Energie" : courir reduit l'energie
T-5.59  Mission "Energie" : manger augmente l'energie
T-5.60  Mission "Energie" : energie <= 0 declanche game over
T-5.61  Mission "Mot de passe" : bonne entree ouvre la porte
T-5.62  Mission "Mot de passe" : mauvaise entree bloque
T-5.63  Projet "Mini-jeu" : le jeu a un score, une boucle et une condition de fin
```

### Tests d'integration

```
T-5.64  Completer Mission 1.1.1 debloque Mission 1.1.2
T-5.65  Completer toutes les missions de Planete 1.1 debloque Planete 1.2
T-5.66  Completer toute la Galaxie 1 debloque la Galaxie 2
T-5.67  Les XP sont correctement attribues apres chaque mission
T-5.68  La progression est sauvegardee cote serveur
T-5.69  La progression est restauree apres reconnexion
T-5.70  POST /api/missions/submit retourne le score et les etoiles
```

## Criteres d'acceptation

- [ ] Le moteur de missions est generique et reutilisable
- [ ] Les 16 activites de la Galaxie 1 sont jouables
- [ ] Les interactions sont fluides et adaptees aux enfants (gros elements, drag-drop intuitif)
- [ ] Le systeme d'aide progressive fonctionne
- [ ] Le scoring et les etoiles sont corrects
- [ ] La progression est synchronisee avec le backend
- [ ] PotoBot reagit visuellement aux actions (animations de succes/erreur)
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 70 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.5.0`
