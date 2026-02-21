# Etape 8 - Gamification & Systeme de Progression

**Version : v0.8.0**
**Branche : `feature/etape-8-gamification`**
**Prerequis : v0.7.0**

## Objectif

Implementer l'ensemble du systeme de gamification : arbre de competences, XP et niveaux, personnalisation du PotoBot, achievements, streak quotidien et defi hebdomadaire. A la fin de cette etape, la progression est recompensee de facon motivante et chaque action pedagogique a un retour gratifiant.

## Livrables

### 8.1 - Arbre de competences ("Le Cerveau de PotoBot")

- [ ] Composant `<SkillTree>` : visualisation de l'arbre de competences
  - Arbre 2D interactif avec zoom et pan
  - Tronc central qui grossit avec la maitrise globale
  - Branches par galaxie (3 branches principales)
  - Noeuds par concept appris (sequence, boucle, condition, variable, classification, RL...)
- [ ] Etats des noeuds :
  - **Verrouille** : gris avec cadenas lumineux pulsant
  - **En cours** : colore avec animation de croissance (feuilles qui poussent)
  - **Maitrise** : pleinement eclore avec etoiles gravitant autour
- [ ] Donnees de l'arbre dans `packages/shared/src/data/skill-tree.ts` :
  ```typescript
  export const skillTree: SkillNode[] = [
    // Galaxie 1
    { id: 'sequence', label: 'Sequence', galaxyId: 1, planetId: 1, prereqs: [] },
    { id: 'condition', label: 'Condition', galaxyId: 1, planetId: 2, prereqs: ['sequence'] },
    { id: 'loop', label: 'Boucle', galaxyId: 1, planetId: 3, prereqs: ['sequence'] },
    { id: 'variable', label: 'Variable', galaxyId: 1, planetId: 4, prereqs: ['condition', 'loop'] },
    // Galaxie 2
    { id: 'data', label: 'Donnees', galaxyId: 2, planetId: 1, prereqs: ['variable'] },
    { id: 'recognition', label: 'Reconnaissance', galaxyId: 2, planetId: 2, prereqs: ['data'] },
    { id: 'training', label: 'Entrainement', galaxyId: 2, planetId: 3, prereqs: ['recognition'] },
    // Galaxie 3
    { id: 'reward', label: 'Recompense', galaxyId: 3, planetId: 1, prereqs: ['training'] },
    { id: 'strategy', label: 'Strategie', galaxyId: 3, planetId: 2, prereqs: ['reward'] },
    { id: 'ethics', label: 'Ethique', galaxyId: 3, planetId: 3, prereqs: ['strategy'] },
  ];
  ```
- [ ] Animation de deblocage quand un noeud passe en "Maitrise"
- [ ] L'arbre est accessible depuis le dashboard

### 8.2 - Systeme XP & Niveaux

- [ ] Logique de calcul XP dans `packages/shared/src/utils/xp.ts` :

  ```typescript
  // XP par mission selon la difficulte et la performance
  function calculateMissionXP(stars: number, hintsUsed: number, difficulty: number): number;

  // XP necessaire pour le prochain niveau
  function xpForLevel(level: number): number;

  // Niveau actuel base sur l'XP total
  function levelFromXP(totalXP: number): number;
  ```

- [ ] Table de niveaux (1 a 50) :
  - Niveau 1-10 : "Robot Debutant" (titres : Curieux, Explorateur, Apprenti...)
  - Niveau 11-20 : "Robot Malin" (titres : Logicien, Penseur, Inventeur...)
  - Niveau 21-30 : "Robot Savant" (titres : Scientifique, Expert, Maitre...)
  - Niveau 31-40 : "Robot Genie" (titres : Visionnaire, Prodige, Virtuose...)
  - Niveau 41-50 : "Robot Sage" (titres : Legendaire, Mythique, Ultime...)
- [ ] Courbe d'XP progressive (chaque niveau demande un peu plus d'XP)
- [ ] Animation de montee de niveau (ecran plein avec fanfare + nouveau titre)
- [ ] Les XP ne peuvent jamais etre perdus (pas de mecanique punitive)

### 8.3 - Streak quotidien

- [ ] Logique de streak dans le backend :
  - Incremente si le joueur joue au moins 1 mission dans les 24h
  - Reset a 0 si plus de 48h sans jouer (grace period de 24h)
  - Record de streak sauvegarde
- [ ] Composant `<StreakWidget>` :
  - Flamme animee avec le nombre de jours
  - Flamme qui grossit avec le streak (tailles par pallier : 3, 7, 14, 30 jours)
  - Animation speciale a 7 jours (flamme dorée) et 30 jours (flamme arc-en-ciel)
- [ ] Bonus XP par streak :
  - 3 jours : +10% XP
  - 7 jours : +25% XP + accessoire exclusif
  - 14 jours : +50% XP
  - 30 jours : +100% XP + accessoire legendaire
- [ ] Notification push (optionnelle) pour rappeler le streak :
  - "PotoBot t'attend ! Ton streak de 5 jours continue !"
  - Configurable par le parent (activation/desactivation)

### 8.4 - Personnalisation du PotoBot

- [ ] Systeme d'inventaire :
  ```typescript
  interface InventoryItem {
    id: string;
    type: 'hat' | 'glasses' | 'antenna' | 'color' | 'expression' | 'dance' | 'background';
    name: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    unlockedBy: string; // ID de la mission/achievement qui debloque
    previewUrl: string;
  }
  ```
- [ ] Backend : `GET /api/inventory` et `POST /api/inventory/equip`
- [ ] Ecran "Atelier de personnalisation" :
  - Vue du PotoBot en grand avec preview en temps reel
  - Onglets par categorie : Chapeaux, Lunettes, Antennes, Couleurs, Expressions
  - Chaque item affiche son etat (debloque / verrouille + condition de deblocage)
  - Drag-drop ou tap pour equiper un item
  - Bouton "Sauvegarder"
- [ ] Items de personnalisation :
  - **Chapeaux (15)** : debloques par missions completees
    - Communs (5) : casquette, bonnet, couronne simple, chapeau de pirate, bob
    - Rares (5) : chapeau de magicien, casque astronaute, tiare, chapeau chef, beret
    - Epiques (3) : couronne royale, chapeau de ninja, heaume de chevalier
    - Legendaires (2) : couronne galactique, chapeau d'Einstein
  - **Lunettes (10)** : debloques par planetes completees
  - **Antennes (8)** : debloques par galaxies et streaks
  - **Couleurs de chassis (12)** : debloques par niveaux
  - **Expressions faciales (6)** : debloques par series de missions
  - **Danses (5)** : debloques par Mega-Projets
  - **Fonds de chambre (3)** : debloques par galaxie completee

### 8.5 - Systeme d'achievements

- [ ] Modele de donnees pour les achievements (deja en DB depuis etape 1)
- [ ] 30 achievements definis dans `packages/shared/src/data/achievements.ts` :
  - **Progression** (10) :
    - "Premier Pas" : completer la premiere mission
    - "Explorateur" : debloquer toutes les planetes de la Galaxie 1
    - "Savant" : completer la Galaxie 2
    - "Sage" : completer la Galaxie 3
    - "Perfectionniste" : obtenir 3 etoiles sur 10 missions
    - "Completiste" : completer toutes les missions (40/40)
    - etc.
  - **Maitrise** (10) :
    - "Logicien" : completer toutes les missions de sequences sans aide
    - "Dresseur" : entrainer un agent RL qui converge en moins de 50 episodes
    - "Data Scientist" : creer un classificateur avec plus de 90% de precision
    - etc.
  - **Social** (5) :
    - "Partageur" : partager un projet
    - "Collaborateur" : completer un defi de classe
    - etc.
  - **Fun** (5) :
    - "Tapoteur" : tapoter PotoBot 100 fois
    - "Danseur" : debloquer toutes les danses
    - etc.
- [ ] Systeme de detection d'achievements en temps reel
- [ ] Notification in-app quand un achievement est debloque (toast + animation)
- [ ] Ecran "Mes Trophees" avec grille de tous les achievements

### 8.6 - Defi hebdomadaire ("Defi Flash")

- [ ] Backend : `GET /api/challenges/current` retourne le defi de la semaine
- [ ] Un defi par semaine, genere automatiquement :
  - Teste une competence deja acquise dans un contexte nouveau
  - Duree : 5 minutes max
  - Type aleatoire parmi les competences maitrisees
- [ ] Ecran de defi :
  - Timer visible (5 min)
  - Mission speciale avec regles modifiees
  - Score et classement (optionnel, mode scolaire uniquement)
- [ ] Recompenses du defi :
  - Participation : +20 XP
  - Completion : +50 XP
  - Score max : +100 XP + badge "Champion de la semaine"

### 8.7 - Ecran "Galerie des Projets"

- [ ] Liste de tous les projets completes par l'enfant
- [ ] Chaque projet affiche :
  - Titre et description
  - Capture d'ecran / animation du resultat
  - Score et etoiles
  - Date de completion
  - Bouton "Rejouer" et bouton "Partager"
- [ ] Filtre par galaxie / planete
- [ ] Tri par date / score

## Tests requis pour validation

### Tests unitaires - XP & Niveaux

```
T-8.1   calculateMissionXP(3, 0, 1) retourne le max d'XP
T-8.2   calculateMissionXP(1, 3, 1) retourne un XP reduit
T-8.3   calculateMissionXP(0, 0, 1) retourne 0
T-8.4   xpForLevel(1) retourne 0
T-8.5   xpForLevel(2) > xpForLevel(1)
T-8.6   xpForLevel(50) est le maximum
T-8.7   levelFromXP(0) retourne 1
T-8.8   levelFromXP(xpForLevel(10)) retourne 10
T-8.9   Les XP ne peuvent jamais etre negatifs
T-8.10  La table des 50 niveaux a des titres uniques
```

### Tests du streak

```
T-8.11  Jouer aujourd'hui incremente le streak
T-8.12  Jouer demain maintient le streak
T-8.13  Ne pas jouer pendant 48h reset le streak
T-8.14  Le record de streak est conserve meme apres un reset
T-8.15  Le bonus XP 3 jours est de +10%
T-8.16  Le bonus XP 7 jours est de +25%
T-8.17  Le bonus XP 30 jours est de +100%
T-8.18  Le streak est calcule en UTC pour eviter les bugs de timezone
```

### Tests de l'arbre de competences

```
T-8.19  L'arbre affiche 10 noeuds
T-8.20  Les noeuds verrouilles sont gris avec cadenas
T-8.21  Les noeuds en cours ont l'animation de croissance
T-8.22  Les noeuds maitrises ont les etoiles
T-8.23  Completer une planete debloque le noeud correspondant
T-8.24  Les prerequis sont respectes (pas de noeud debloque sans prereqs)
T-8.25  Le tronc grossit avec le nombre de noeuds maitrises
```

### Tests de personnalisation

```
T-8.26  L'inventaire charge les items debloques depuis l'API
T-8.27  Un item verrouille affiche sa condition de deblocage
T-8.28  Equiper un chapeau met a jour le PotoBot visuellement
T-8.29  Equiper des lunettes met a jour le PotoBot visuellement
T-8.30  Equiper une couleur change la couleur du PotoBot
T-8.31  La sauvegarde persiste l'equipement choisi
T-8.32  Completer une mission debloque les items correspondants
T-8.33  Les items rares ont un effet visuel de rarete (bordure doree, brillance)
T-8.34  Le total d'items est correct (15+10+8+12+6+5+3 = 59 items)
```

### Tests des achievements

```
T-8.35  "Premier Pas" se declenche a la premiere mission completee
T-8.36  "Explorateur" se declenche quand toutes les planetes G1 sont debloquees
T-8.37  "Completiste" se declenche a 40/40 missions completees
T-8.38  "Tapoteur" se declenche apres 100 taps sur PotoBot
T-8.39  Un achievement ne peut etre debloque qu'une seule fois
T-8.40  La notification d'achievement s'affiche correctement
T-8.41  L'ecran "Mes Trophees" affiche tous les achievements avec leur etat
T-8.42  Les 30 achievements sont definis avec titre, description, icone et XP
```

### Tests du defi hebdomadaire

```
T-8.43  GET /api/challenges/current retourne un defi valide
T-8.44  Le defi change chaque semaine (lundi 00:00 UTC)
T-8.45  Le defi ne teste que des competences deja acquises
T-8.46  Le timer de 5 minutes fonctionne correctement
T-8.47  Les XP de participation sont attribues
T-8.48  Les XP de completion sont attribues
T-8.49  Le classement est optionnel (mode scolaire uniquement)
```

### Tests de la galerie

```
T-8.50  La galerie affiche tous les projets completes
T-8.51  Un projet affiche sa capture d'ecran et son score
T-8.52  Le filtre par galaxie fonctionne
T-8.53  Le tri par date fonctionne
T-8.54  Le bouton "Rejouer" renvoie vers le projet
T-8.55  Le bouton "Partager" genere un lien/image partageable
```

## Criteres d'acceptation

- [ ] L'arbre de competences est visuellement impressionnant et interactif
- [ ] Le systeme XP/niveaux est motivant sans etre punitif
- [ ] Le streak encourage la regularite sans creer d'anxiete
- [ ] La personnalisation offre un sentiment de progression tangible
- [ ] Les achievements sont equilibres et atteignables
- [ ] Le defi hebdomadaire apporte de la variete
- [ ] Aucun achat in-app, tout est obtenu par le merite
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 55 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.8.0`
