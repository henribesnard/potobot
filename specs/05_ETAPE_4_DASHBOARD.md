# Etape 4 - Dashboard, Navigation & Carte du Parcours

**Version : v0.4.0**
**Branche : `feature/etape-4-dashboard`**
**Prerequis : v0.3.0**

## Objectif

Implementer le tableau de bord personnel ("chambre" du PotoBot), la carte du parcours (Galaxies > Planetes > Missions) et la navigation complete entre tous les ecrans. A la fin de cette etape, l'enfant peut explorer la carte du parcours, voir sa progression, et acceder a la chambre de son PotoBot.

## Livrables

### 4.1 - Tableau de bord ("Chambre de PotoBot")

- [ ] Zone centrale : PotoBot anime en grand (idle animation)
  - Le PotoBot porte ses accessoires debloques
  - Animation reactive au toucher (l'enfant peut tapoter PotoBot)
  - PotoBot reagit avec des expressions (rire, clignement, saut)
- [ ] Barre d'XP en haut : niveau actuel, XP, progression vers le niveau suivant
- [ ] Indicateur de streak quotidien (flamme + nombre de jours)
- [ ] Zone de notifications/suggestions :
  - "Continue ta mission !" (si mission en cours)
  - "Nouveau defi disponible !" (defi hebdomadaire)
  - "Tu as gagne un chapeau !" (accessoire debloque)
- [ ] Bouton d'acces rapide a la prochaine mission
- [ ] Mini arbre de competences (version simplifiee, preview)
- [ ] Donnees chargees depuis `GET /api/users/me`

### 4.2 - Carte des Galaxies

- [ ] Vue de la carte spatiale avec les 3 Galaxies :
  - Galaxie 1 : "La Mecanique du Monde" (Algorithmes) - bleu/violet
  - Galaxie 2 : "Le Cerveau de PotoBot" (Machine Learning) - teal/vert
  - Galaxie 3 : "PotoBot Apprend Seul" (Reinforcement Learning) - orange/jaune
- [ ] Chaque galaxie est representee par un amas d'etoiles/nebuleuse
- [ ] Galaxie 1 debloquee par defaut, les autres verrouillees
- [ ] Indicateur de progression sur chaque galaxie (% de completion)
- [ ] Animation de vol spatial entre les galaxies (transition)
- [ ] Tap sur une galaxie -> navigation vers la vue des planetes

### 4.3 - Vue des Planetes (dans une Galaxie)

- [ ] Liste verticale scrollable des planetes de la galaxie selectionnee
- [ ] Pour la Galaxie 1, 4 planetes :
  - 1.1 Les Ordres (Sequence)
  - 1.2 Les Choix (Conditions)
  - 1.3 Les Repetitions (Boucles)
  - 1.4 Les Variables (Memoire)
- [ ] Chaque planete affiche :
  - Nom et icone thematique
  - Nombre de missions completees / total
  - Etat : verrouille / en cours / complete
  - Barre de progression
- [ ] La premiere planete est debloquee, les suivantes se debloquent en sequence
- [ ] Animation de "decouverte" quand une planete est debloquee pour la premiere fois

### 4.4 - Vue des Missions (dans une Planete)

- [ ] Liste des missions de la planete (3 missions + 1 projet)
- [ ] Chaque mission affiche :
  - Numero et titre
  - Icone thematique
  - Etat (locked / unlocked / in_progress / completed)
  - Etoiles gagnees (0 a 3)
  - Duree estimee (10-15 min)
- [ ] Le Mega-Projet apparait a la fin, visuellement distinct (plus gros, dore)
- [ ] Les missions se debloquent en sequence (il faut completer la mission N pour debloquer N+1)
- [ ] Tap sur une mission debloquee -> navigation vers l'ecran de mission (placeholder pour l'instant)

### 4.5 - Ecran de profil & statistiques

- [ ] Informations du joueur :
  - Pseudo et avatar
  - Niveau et XP total
  - Date d'inscription
  - Streak actuel et record
- [ ] Statistiques globales :
  - Missions completees / total
  - Nombre total d'etoiles
  - Temps de jeu estime
  - Competences maitrisees (arbre simplifie)
- [ ] Section "Mon PotoBot" :
  - Affichage du PotoBot avec accessoires
  - Bouton "Personnaliser" (placeholder, sera implemente en etape 8)
- [ ] Bouton "Deconnexion"
- [ ] Bouton "Supprimer mon compte" (avec confirmation double)

### 4.6 - Donnees statiques du curriculum

- [ ] Fichier `packages/shared/src/data/curriculum.ts` contenant :

  ```typescript
  export interface Mission {
    id: number;
    title: string;
    description: string;
    duration: number; // minutes
    type: 'mission' | 'project';
    concepts: string[];
  }

  export interface Planet {
    id: number;
    title: string;
    subtitle: string;
    concept: string;
    icon: string;
    missions: Mission[];
  }

  export interface Galaxy {
    id: number;
    title: string;
    subtitle: string;
    color: string;
    planets: Planet[];
  }

  export const curriculum: Galaxy[] = [
    /* ... */
  ];
  ```

- [ ] Toutes les missions des 3 galaxies definies avec titres et descriptions
- [ ] Total : 3 galaxies, 10 planetes, 30 missions + 10 projets = 40 activites

### 4.7 - Synchronisation de la progression

- [ ] Hook `useProgression()` qui :
  - Charge la progression depuis l'API au montage
  - Cache les donnees localement (AsyncStorage) pour le mode offline
  - Synchronise les changements avec le backend
  - Expose l'etat de chaque mission (locked/unlocked/completed)
- [ ] Hook `useUser()` qui :
  - Charge le profil utilisateur
  - Expose le niveau, XP, streak
  - Met a jour les donnees en temps reel

## Tests requis pour validation

### Tests unitaires - Donnees

```
T-4.1   curriculum contient exactement 3 galaxies
T-4.2   Galaxie 1 contient 4 planetes
T-4.3   Galaxie 2 contient 3 planetes
T-4.4   Galaxie 3 contient 3 planetes
T-4.5   Chaque planete contient 3 missions + 1 projet
T-4.6   Le total des activites est 40
T-4.7   Tous les IDs sont uniques dans le curriculum
T-4.8   Chaque mission a un titre, une description et une duree
```

### Tests de composants - Dashboard

```
T-4.9   Le dashboard affiche le PotoBot de l'utilisateur
T-4.10  Le dashboard affiche le niveau et l'XP
T-4.11  Le dashboard affiche le streak
T-4.12  Le dashboard affiche la suggestion de prochaine mission
T-4.13  Le bouton "Continuer" navigue vers la mission en cours
T-4.14  Le PotoBot reagit au toucher (animation)
```

### Tests de composants - Carte des Galaxies

```
T-4.15  La carte affiche 3 galaxies
T-4.16  La Galaxie 1 est debloquee par defaut
T-4.17  Les Galaxies 2 et 3 sont verrouillees au depart
T-4.18  Le pourcentage de progression s'affiche correctement
T-4.19  Cliquer sur une galaxie debloquee navigue vers ses planetes
T-4.20  Cliquer sur une galaxie verrouilee ne fait rien (ou affiche un message)
```

### Tests de composants - Planetes

```
T-4.21  La vue planetes affiche les planetes de la galaxie selectionnee
T-4.22  La premiere planete est debloquee
T-4.23  Les planetes suivantes sont verrouillees si la precedente n'est pas complete
T-4.24  Une planete complete affiche sa barre a 100%
T-4.25  Cliquer sur une planete debloquee navigue vers ses missions
```

### Tests de composants - Missions

```
T-4.26  La vue missions affiche 3 missions + 1 projet
T-4.27  La premiere mission est debloquee
T-4.28  Les missions se debloquent en sequence
T-4.29  Une mission completee affiche ses etoiles
T-4.30  Le mega-projet est visuellement distinct
T-4.31  Cliquer sur une mission debloquee navigue vers l'ecran de jeu
T-4.32  Cliquer sur une mission verrouilee ne fait rien
```

### Tests de composants - Profil

```
T-4.33  Le profil affiche le pseudo et l'avatar
T-4.34  Le profil affiche le niveau et l'XP total
T-4.35  Le profil affiche les statistiques de progression
T-4.36  Le bouton deconnexion efface le token et redirige vers le login
T-4.37  Le bouton supprimer le compte demande une double confirmation
T-4.38  Apres suppression, l'utilisateur est redirige vers l'onboarding
```

### Tests des hooks

```
T-4.39  useProgression() charge les donnees depuis l'API
T-4.40  useProgression() retourne l'etat correct pour chaque mission
T-4.41  useProgression() cache les donnees localement
T-4.42  useProgression() synchronise les changements avec le backend
T-4.43  useUser() charge le profil utilisateur
T-4.44  useUser() met a jour le niveau apres un gain d'XP
T-4.45  useUser() calcule correctement le streak
```

### Tests de navigation

```
T-4.46  Dashboard -> Aventure -> Galaxie -> Planete -> Mission : flux complet
T-4.47  Le bouton retour fonctionne a chaque niveau
T-4.48  La tab bar est visible sur dashboard, carte, projets, profil
T-4.49  La deeplink vers une mission specifique fonctionne
```

## Criteres d'acceptation

- [ ] Le dashboard affiche le PotoBot et les infos du joueur
- [ ] La carte des galaxies est navigable et visuellement attractive
- [ ] La progression est chargee depuis le backend et cachee localement
- [ ] Les missions/planetes se debloquent dans le bon ordre
- [ ] Le profil affiche les statistiques completes
- [ ] La navigation est fluide et coherente
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 49 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.4.0`
