# Etape 7 - Galaxie 3 : PotoBot Apprend Seul (Reinforcement Learning)

**Version : v0.7.0**
**Branche : `feature/etape-7-galaxie-3`**
**Prerequis : v0.6.0**

## Objectif

Implementer les 12 activites de la Galaxie 3 "PotoBot Apprend Seul" qui enseigne les concepts de Reinforcement Learning. L'enfant decouvre qu'une IA peut apprendre par essais et erreurs en recevant des recompenses. A la fin de cette etape, tout le parcours pedagogique est jouable.

## Livrables

### 7.1 - Moteur de Reinforcement Learning simplifie

- [ ] Implementation d'un agent RL visuel dans `packages/ml-engine/` :

  ```typescript
  class SimpleRLAgent {
    // Environnement : grille 2D avec cases
    constructor(gridSize: number, rewards: RewardMap);

    // Politique d'action de l'agent
    getAction(state: GridPosition): Action; // up, down, left, right

    // L'enfant donne une recompense/penalite
    giveReward(state: GridPosition, action: Action, value: number): void;

    // Entrainement : N episodes d'exploration
    trainEpisode(): EpisodeResult;
    trainMultiple(episodes: number, onProgress: (ep: number) => void): void;

    // Q-Table accessible (version simplifiee visuelle)
    getQTable(): QTableVisualization;

    // Metriques
    getTotalReward(): number;
    getExplorationRate(): number; // epsilon
    getSuccessRate(): number;

    // Reset
    reset(): void;
  }

  interface RewardMap {
    [key: string]: number; // "x,y" -> reward value
  }

  interface QTableVisualization {
    cells: {
      position: GridPosition;
      values: { up: number; down: number; left: number; right: number };
      bestAction: Action;
    }[];
  }
  ```

- [ ] Algorithme Q-Learning simplifie :
  - Q-Table visible et comprehensible (tableau colore)
  - Epsilon-greedy exploration (explore vs exploite)
  - Learning rate et discount factor fixes (parametres caches pour l'enfant)
  - Convergence rapide (petites grilles 5x5 a 8x8)

- [ ] Visualisation en temps reel :
  - PotoBot qui se deplace sur la grille
  - Trace du chemin emprunte
  - Couleur des cases selon la valeur Q (chaud = recompense, froid = penalite)
  - Compteur d'episodes et de recompenses totales

### 7.2 - Composants d'interaction RL

- [ ] `<RLGrid>` : grille d'environnement RL
  - Cases avec icones (tresor, mur, piege, depart, arrivee)
  - PotoBot anime qui se deplace
  - Trace du chemin emprunte (ligne pointillee)
  - Heatmap de valeurs Q en overlay
- [ ] `<RewardEditor>` : editeur de recompenses
  - L'enfant clique sur une case et assigne une valeur
  - Slider -10 a +10 avec couleurs (rouge negatif, vert positif)
  - Previsualisation visuelle (taille de l'icone selon la valeur)
- [ ] `<TrainingControls>` : controles d'entrainement
  - Bouton "Lancer 1 essai" (pas a pas)
  - Bouton "Lancer 10 essais" (accelere)
  - Bouton "Lancer 100 essais" (rapide)
  - Slider de vitesse d'animation
  - Bouton pause / reset
- [ ] `<QTableView>` : visualisation de la Q-Table
  - Grille avec fleches directionnelles dans chaque case
  - Taille/opacite de la fleche proportionnelle a la valeur Q
  - L'enfant voit la "memoire" de PotoBot se remplir
- [ ] `<RewardGraph>` : graphe de recompenses cumulees
  - Courbe qui monte (ou descend) au fil des episodes
  - Axes simples, etiquettes en langage enfant
- [ ] `<MazeEditor>` : editeur de labyrinthe (pour les projets)
  - Grille editable : placer murs, tresors, pieges
  - Definir depart et arrivee
  - Sauvegarder et partager le labyrinthe

### 7.3 - Planete 3.1 : Les Recompenses (Motiver PotoBot)

#### Mission 1 : "La premiere lecon"

- [ ] Scene : grille 5x5 simple, PotoBot au centre
- [ ] Un tresor est place dans un coin
- [ ] PotoBot bouge aleatoirement au debut (pas de Q-Table)
- [ ] L'enfant clique sur une etoile chaque fois que PotoBot va dans la bonne direction
- [ ] Apres 10 recompenses manuelles, PotoBot commence a aller plus souvent vers le tresor
- [ ] Apres 20 recompenses, PotoBot va directement au tresor
- [ ] Message : "Tu viens d'apprendre a PotoBot en le recompensant !"

#### Mission 2 : "Les mauvaises recompenses"

- [ ] Scene : meme grille, mais l'enfant DOIT recompenser les mauvaises actions
- [ ] Instructions : "Donne une etoile quand PotoBot s'eloigne du tresor"
- [ ] Resultat : PotoBot apprend a fuir le tresor
- [ ] L'enfant observe que PotoBot fait exactement ce qu'on lui dit d'optimiser
- [ ] Discussion animee : "PotoBot n'est pas mechant, il fait juste ce qu'on lui a appris !"
- [ ] Introduction au concept d'alignement IA

#### Mission 3 : "Le systeme de points"

- [ ] Scene : grille 5x5 avec tresor (+10), deplacement correct (+1), mur (-5)
- [ ] L'enfant assigne les valeurs de recompense via l'editeur
- [ ] Entrainement automatique de PotoBot (100 episodes)
- [ ] L'enfant observe comment les valeurs de recompense changent la strategie
- [ ] Experimentation : changer les valeurs et observer les differences
  - +10 tresor, -1 mur -> PotoBot prend des risques
  - +10 tresor, -10 mur -> PotoBot evite a tout prix les murs
  - +1 tresor, -10 mur -> PotoBot ne bouge presque pas

#### Projet 8 : "Mon dresseur de robot"

- [ ] L'enfant concoit un labyrinthe personnalise avec `<MazeEditor>`
- [ ] Il place : murs, tresors, pieges, depart, arrivee
- [ ] Il definit les recompenses pour chaque element
- [ ] Il entraine PotoBot et observe l'apprentissage
- [ ] 3 niveaux de difficulte du labyrinthe (taille croissante)
- [ ] Sauvegarde et partage du labyrinthe

### 7.4 - Planete 3.2 : Les Strategies (Penser a long terme)

#### Mission 1 : "Le piege de la recompense facile"

- [ ] Scene : grille avec deux chemins
  - Chemin court (3 cases) : recompense = 5
  - Chemin long (8 cases) : recompense = 50
- [ ] Au debut, PotoBot choisit le chemin court (recompense immediate)
- [ ] Avec un discount factor adapte, PotoBot apprend a choisir le long chemin
- [ ] L'enfant ajuste un slider "patience" (= discount factor)
  - Patience faible -> chemin court
  - Patience elevee -> chemin long
- [ ] Message : "Parfois, il faut etre patient pour avoir une plus grande recompense !"

#### Mission 2 : "Eviter le danger"

- [ ] Scene : grille avec zones de penalite sur le chemin le plus court
- [ ] PotoBot doit apprendre a contourner les zones dangereuses
- [ ] Meme si le chemin est plus long, la recompense nette est meilleure
- [ ] Visualisation : couleurs de risque sur les cases (heatmap)
- [ ] L'enfant observe la Q-Table evoluer et les fleches changer de direction

#### Mission 3 : "La memoire de l'agent"

- [ ] Scene : grille 5x5 avec la Q-Table affichee a cote
- [ ] L'enfant lance les episodes un par un (pas a pas)
- [ ] Apres chaque episode, la Q-Table se met a jour visiblement
- [ ] Fleches dans chaque case montrent la meilleure direction apprise
- [ ] L'enfant voit la "memoire" se remplir progressivement
- [ ] A la fin : toutes les cases ont des fleches claires -> PotoBot sait ou aller
- [ ] Comparaison : Q-Table vide (debut) vs Q-Table remplie (fin)

#### Projet 9 : "La grande course"

- [ ] L'enfant cree un circuit avec `<MazeEditor>` :
  - Obstacles (murs, pieges)
  - Recompenses (tresors, bonus)
  - Penalites (trous, monstres)
- [ ] 3 niveaux de difficulte :
  - Facile (5x5, peu d'obstacles)
  - Moyen (7x7, obstacles + pieges)
  - Difficile (10x10, labyrinthe complexe)
- [ ] PotoBot s'entraine sur chaque niveau
- [ ] Metriques par niveau : episodes pour converger, score final, chemin optimal trouve

### 7.5 - Planete 3.3 : L'Ethique de l'IA (Capstone)

#### Mission 1 : "Le robot injuste"

- [ ] Scene : PotoBot distribue de la nourriture a 5 robots de tailles differentes
- [ ] Recompense initiale : +1 par distribution, bonus si distribution rapide
- [ ] Resultat : PotoBot ne nourrit que les robots proches/rapides a atteindre
- [ ] L'enfant constate l'injustice : les robots eloignes ne mangent jamais
- [ ] L'enfant reprogramme les recompenses pour une distribution equitable :
  - +2 pour un robot jamais nourri
  - +1 pour un robot deja nourri
  - -1 si un robot n'a pas mange depuis 3 tours
- [ ] Resultat : distribution equitable

#### Mission 2 : "Qui decide ?"

- [ ] Scene : discussion interactive animee (pas de gameplay pur)
- [ ] PotoBot a fait une erreur (il a trie des images de facon biaisee)
- [ ] Questions a l'enfant (QCM illustre) :
  - "Qui est responsable ?" -> Celui qui l'a programme / Celui qui a cree les donnees / PotoBot
  - "Comment eviter ca ?" -> Plus de donnees / Des donnees plus variees / Verifier les resultats
  - "Est-ce que PotoBot est mechant ?" -> Non, il fait ce qu'on lui a appris
- [ ] Discussion animee avec PotoBot qui reagit aux reponses
- [ ] Pas de score : l'objectif est la reflexion

#### Mission 3 : "L'IA bienveillante"

- [ ] Scene : l'enfant concoit un systeme de recompenses equitable
- [ ] Scenario : PotoBot doit distribuer des jouets a une classe
- [ ] Contraintes : chaque enfant doit recevoir au moins 1 jouet
- [ ] L'enfant definit les regles de distribution
- [ ] Validation par un "jury" de 3 robots animes qui posent des questions :
  - "Est-ce que tous les enfants ont au moins 1 jouet ?"
  - "Est-ce que tu as favorise certains enfants ?"
  - "Peux-tu expliquer pourquoi tu as fait ces choix ?"
- [ ] L'enfant repond en selectionnant des arguments pre-ecrits

#### Projet 10 : "Mon IA responsable"

- [ ] Projet de fin de parcours (capstone)
- [ ] L'enfant presente son PotoBot entraine de la Galaxie 3
- [ ] Il documente :
  - Les choix de recompenses et pourquoi
  - Les erreurs rencontrees et les corrections
  - Les biais eventuels detectes
- [ ] Format : "poster" numerique avec texte + images + graphes
- [ ] Validation : au moins 3 sections remplies
- [ ] Celebration finale : animation speciale de completion de la Galaxie 3

## Tests requis pour validation

### Tests du moteur RL

```
T-7.1   SimpleRLAgent initialise une Q-Table vide pour une grille NxN
T-7.2   SimpleRLAgent.getAction() retourne une action valide (up/down/left/right)
T-7.3   SimpleRLAgent.giveReward() met a jour la Q-Table correctement
T-7.4   SimpleRLAgent.trainEpisode() complete un episode
T-7.5   SimpleRLAgent.trainMultiple() execute N episodes avec callback
T-7.6   SimpleRLAgent.getQTable() retourne une visualisation valide
T-7.7   SimpleRLAgent.getTotalReward() retourne la somme des recompenses
T-7.8   SimpleRLAgent.getSuccessRate() retourne un taux entre 0 et 1
T-7.9   Apres 100 episodes, l'agent converge vers une politique stable
T-7.10  L'agent evite les cases avec des penalites negatives
T-7.11  L'agent prefere les cases avec les recompenses les plus elevees
T-7.12  Avec un discount factor eleve, l'agent planifie a long terme
T-7.13  Avec un discount factor faible, l'agent est myope
T-7.14  L'epsilon-greedy reduit l'exploration au fil du temps
T-7.15  Un reset remet la Q-Table a zero
```

### Tests des composants RL

```
T-7.16  RLGrid affiche une grille de la bonne taille
T-7.17  RLGrid place PotoBot a la position correcte
T-7.18  RLGrid affiche les icones de recompense/penalite
T-7.19  RLGrid anime le deplacement de PotoBot
T-7.20  RLGrid trace le chemin emprunte
T-7.21  RewardEditor permet d'assigner une valeur a une case
T-7.22  RewardEditor affiche la valeur avec la bonne couleur
T-7.23  TrainingControls lance 1 essai
T-7.24  TrainingControls lance 10 essais
T-7.25  TrainingControls pause l'entrainement
T-7.26  QTableView affiche les fleches directionnelles
T-7.27  QTableView met a jour les fleches apres un episode
T-7.28  RewardGraph trace la courbe de recompenses cumulees
T-7.29  MazeEditor permet de placer des murs
T-7.30  MazeEditor permet de placer des tresors
T-7.31  MazeEditor sauvegarde le labyrinthe
```

### Tests des missions - Planete 3.1

```
T-7.32  Mission "Premiere lecon" : recompenser la bonne direction ameliore PotoBot
T-7.33  Mission "Premiere lecon" : PotoBot finit par atteindre le tresor
T-7.34  Mission "Mauvaises recompenses" : PotoBot apprend le mauvais comportement
T-7.35  Mission "Mauvaises recompenses" : le resultat est l'inverse de l'attendu
T-7.36  Mission "Systeme de points" : valeurs de recompense changent la strategie
T-7.37  Mission "Systeme de points" : -10 mur fait eviter les murs
T-7.38  Projet "Dresseur" : le labyrinthe personnalise fonctionne
T-7.39  Projet "Dresseur" : PotoBot s'entraine et converge
```

### Tests des missions - Planete 3.2

```
T-7.40  Mission "Piege" : patience faible -> chemin court
T-7.41  Mission "Piege" : patience elevee -> chemin long
T-7.42  Mission "Danger" : PotoBot apprend a contourner les penalites
T-7.43  Mission "Memoire" : la Q-Table se remplit au fil des episodes
T-7.44  Mission "Memoire" : la Q-Table remplie donne un chemin optimal
T-7.45  Projet "Grande course" : les 3 niveaux sont jouables
T-7.46  Projet "Grande course" : les metriques sont enregistrees
```

### Tests des missions - Planete 3.3

```
T-7.47  Mission "Robot injuste" : les recompenses biaisees creent une inegalite
T-7.48  Mission "Robot injuste" : reprogrammer corrige l'inegalite
T-7.49  Mission "Qui decide" : les 3 questions sont presentees
T-7.50  Mission "Qui decide" : les reponses sont enregistrees
T-7.51  Mission "IA bienveillante" : la validation par le jury fonctionne
T-7.52  Mission "IA bienveillante" : les 3 questions du jury sont posees
T-7.53  Projet "IA responsable" : le poster est genere avec au moins 3 sections
T-7.54  Projet "IA responsable" : la celebration finale se declenche
```

### Tests d'integration

```
T-7.55  Completer Galaxie 2 debloque Galaxie 3
T-7.56  La progression RL est sauvegardee correctement
T-7.57  Les labyrinthes personnalises sont sauvegardes
T-7.58  Completer la Galaxie 3 marque le parcours comme termine
T-7.59  Le moteur RL est performant (< 1s pour 100 episodes sur grille 8x8)
T-7.60  Tous les etats de progression sont corrects apres les 3 galaxies
```

## Criteres d'acceptation

- [ ] Les 12 activites de la Galaxie 3 sont jouables
- [ ] Le Q-Learning fonctionne et converge visuellement
- [ ] L'enfant peut interagir avec les recompenses et observer l'impact
- [ ] La Q-Table est comprehensible visuellement
- [ ] La Planete Ethique suscite la reflexion (pas juste du gameplay)
- [ ] Completer la Galaxie 3 donne un sentiment de completion
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 60 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.7.0`
