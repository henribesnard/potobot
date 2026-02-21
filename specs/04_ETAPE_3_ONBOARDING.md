# Etape 3 - Onboarding & Creation de Profil

**Version : v0.3.0**
**Branche : `feature/etape-3-onboarding`**
**Prerequis : v0.2.0**

## Objectif

Implementer le flux d'onboarding complet : ecran de bienvenue, choix du pseudo, selection du PotoBot, scene d'introduction animee, et question de niveau. A la fin de cette etape, un nouvel utilisateur peut creer son profil et arriver sur le dashboard avec son PotoBot personnalise.

## Livrables

### 3.1 - Ecran Splash & Animation de demarrage

- [ ] Splash screen avec le logo PotoBot (fond violet #7C3AED)
- [ ] Animation de demarrage (Lottie) de 3 secondes max
- [ ] Transition fluide vers l'onboarding (premiere utilisation) ou le dashboard (utilisateur existant)
- [ ] Detection automatique de l'etat de connexion (token en AsyncStorage)

### 3.2 - Etape 1 : "Qui es-tu ?" - Choix du pseudo

- [ ] Interface de selection du pseudo avec 3 modes :
  1. **Liste de pseudo rigolos** : 40 pseudos pre-definis en grille scrollable
     - Classes par theme (animaux, planetes, super-heros, bonbons)
     - Chaque pseudo illustre par un mini-avatar anime
     - 10 par categorie
  2. **Entree vocale** : bouton micro qui transcrit le prenom
     - Integration `expo-speech` ou API Web Speech
     - Le prenom est lu a voix haute pour validation ("Tu t'appelles Léo ?")
     - Bouton "Oui" / "Non, recommencer"
  3. **Clavier illustre** : clavier virtuel avec pictogrammes en dernier recours
     - Lettres colorees, grosses touches
     - Validation avec un bouton "C'est moi !"
- [ ] Fichier de donnees `packages/shared/src/data/pseudonyms.ts` avec les 40 pseudos
- [ ] Animation de celebration quand le pseudo est choisi

### 3.3 - Etape 2 : Choisir son PotoBot de depart

- [ ] Carrousel horizontal de 6 PotoBots de base
- [ ] Chaque PotoBot a :
  - Un design unique (couleur, forme des yeux, antenne)
  - Une animation idle (clignement, balancement, bulles)
  - Un nom par defaut et une description humoristique (voix off)
- [ ] Donnees des 6 PotoBots dans `packages/shared/src/data/starter-bots.ts` :
  ```typescript
  export const starterBots = [
    { id: 'bolt', name: 'Bolt', color: '#7C3AED', description: '...', eyeShape: 'round' },
    { id: 'pixel', name: 'Pixel', color: '#0D9488', description: '...', eyeShape: 'square' },
    { id: 'nova', name: 'Nova', color: '#F59E0B', description: '...', eyeShape: 'star' },
    { id: 'glitch', name: 'Glitch', color: '#EA580C', description: '...', eyeShape: 'zigzag' },
    { id: 'spark', name: 'Spark', color: '#16A34A', description: '...', eyeShape: 'triangle' },
    { id: 'byte', name: 'Byte', color: '#EC4899', description: '...', eyeShape: 'oval' },
  ];
  ```
- [ ] Possibilite de renommer le PotoBot choisi
- [ ] Animation de selection (le PotoBot saute de joie)

### 3.4 - Etape 3 : "Sais-tu ce qu'est le codage ?"

- [ ] Scene animee de 90 secondes (non skippable la premiere fois) :
  - Partie 1 (45s) : "Donner des ordres a un robot" (algorithmes)
    - Animation : PotoBot suit des instructions pas a pas
  - Partie 2 (45s) : "Apprendre a un robot a apprendre" (IA/ML)
    - Animation : PotoBot apprend a reconnaitre des formes
- [ ] Voix off avec sous-titres (accessibilite)
- [ ] Integration audio avec `expo-av`
- [ ] Apres la scene : question de niveau (QCM illustre) :
  - "As-tu deja programme quelque chose ?"
  - Reponse A (illustration) : "Non, jamais !" -> debutant
  - Reponse B (illustration) : "Oui, un peu !" -> intermediaire
- [ ] Stockage du niveau initial dans le profil (`initialLevel`)

### 3.5 - Ecran de confirmation & transition

- [ ] Ecran recap : "Voila ton PotoBot [Nom] ! Tu es pret pour l'aventure !"
- [ ] Affichage du PotoBot avec le pseudo du joueur
- [ ] Bouton "C'est parti !" avec animation de lancement (fusee)
- [ ] Appel API `POST /api/auth/register` avec toutes les donnees collectees
- [ ] Sauvegarde du token en AsyncStorage
- [ ] Navigation vers le dashboard

### 3.6 - Gestion du consentement parental

- [ ] Si age < 13 (ou si pas d'age renseigne, hypothese < 13) :
  - Ecran intermediaire demandant l'email du parent
  - Message : "Demande a un adulte de t'aider !"
  - Envoi d'un email au parent avec lien de consentement
  - L'enfant peut jouer en mode limite en attendant le consentement
- [ ] Ecran de confirmation parentale (page web simple accessible via lien email)

## Tests requis pour validation

### Tests unitaires - Donnees

```
T-3.1   Le fichier pseudonyms contient exactement 40 pseudos
T-3.2   Les pseudos sont repartis en 4 categories de 10
T-3.3   Tous les pseudos sont uniques
T-3.4   Le fichier starterBots contient exactement 6 robots
T-3.5   Chaque robot a un id, name, color, description, eyeShape
T-3.6   Tous les ids de robots sont uniques
T-3.7   Toutes les couleurs sont des hex valides
```

### Tests de composants - Ecran pseudo

```
T-3.8   L'ecran affiche les 4 categories de pseudos
T-3.9   Cliquer sur un pseudo le selectionne visuellement
T-3.10  Le pseudo selectionne est affiche en grand
T-3.11  Le bouton "Continuer" est desactive sans selection
T-3.12  Le bouton "Continuer" est actif avec un pseudo selectionne
T-3.13  Le clavier illustre permet de saisir un pseudo custom
T-3.14  Le pseudo custom est limite a 20 caracteres
T-3.15  Le pseudo custom rejette les caracteres speciaux dangereux
```

### Tests de composants - Ecran PotoBot

```
T-3.16  Le carrousel affiche les 6 PotoBots
T-3.17  Swiper affiche le PotoBot suivant/precedent
T-3.18  Le PotoBot selectionne est agrandi
T-3.19  Le nom et la description du PotoBot sont affiches
T-3.20  Le champ de renommage permet de changer le nom
T-3.21  Le nom du PotoBot est limite a 15 caracteres
T-3.22  Le bouton "Choisir" est toujours actif (selection par defaut)
```

### Tests de composants - Scene d'intro

```
T-3.23  La scene d'intro dure environ 90 secondes
T-3.24  La scene n'est pas skippable la premiere fois
T-3.25  La scene est skippable les fois suivantes
T-3.26  Les sous-titres s'affichent pendant la scene
T-3.27  Le QCM de niveau s'affiche apres la scene
T-3.28  Choisir "Non, jamais !" definit le niveau a "beginner"
T-3.29  Choisir "Oui, un peu !" definit le niveau a "intermediate"
```

### Tests d'integration - Flux complet

```
T-3.30  Le flux complet onboarding cree un profil via l'API
T-3.31  Le token est sauvegarde en AsyncStorage apres l'inscription
T-3.32  La navigation redirige vers le dashboard apres l'onboarding
T-3.33  Un utilisateur deja connecte bypass l'onboarding
T-3.34  L'email parental est envoye si age < 13
T-3.35  Le mode limite fonctionne sans consentement parental
```

### Tests d'accessibilite

```
T-3.36  Tous les elements interactifs sont accessibles au screen reader
T-3.37  La voix off a des sous-titres visibles
T-3.38  Les couleurs des PotoBots ont un contraste suffisant
T-3.39  La navigation est possible sans geste complexe (swipe remplacable par boutons)
```

## Criteres d'acceptation

- [ ] L'onboarding se complete en moins de 3 minutes
- [ ] Les 3 modes de saisie du pseudo fonctionnent
- [ ] Les 6 PotoBots sont affichables et selectionnables
- [ ] La scene d'intro est fluide (60 fps)
- [ ] Le QCM de niveau personnalise le parcours
- [ ] Le consentement parental est gere
- [ ] Le flux se connecte au backend (register + login)
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 39 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.3.0`
