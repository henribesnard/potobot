# Etape 6 - Galaxie 2 : Le Cerveau de PotoBot (Machine Learning)

**Version : v0.6.0**
**Branche : `feature/etape-6-galaxie-2`**
**Prerequis : v0.5.0**

## Objectif

Implementer les 12 activites de la Galaxie 2 "Le Cerveau de PotoBot" qui enseigne les concepts de Machine Learning aux enfants. Integrer TensorFlow.js pour les demonstrations d'entrainement et d'inference en temps reel cote client. A la fin de cette etape, l'enfant comprend qu'une IA apprend a partir d'exemples.

## Livrables

### 6.1 - Moteur ML simplifie (`packages/ml-engine/`)

- [ ] Wrapper TensorFlow.js adapte aux enfants :

  ```typescript
  class SimpleClassifier {
    // Ajouter des exemples d'entrainement
    addExample(imageData: ImageData, label: string): void;

    // Entrainer le modele (avec callback de progression)
    train(onProgress: (epoch: number, accuracy: number) => void): Promise<void>;

    // Classifier une nouvelle image
    predict(imageData: ImageData): Promise<{ label: string; confidence: number }>;

    // Obtenir les metriques
    getAccuracy(): number;
    getConfusionMatrix(): ConfusionMatrix;

    // Reset
    reset(): void;
  }
  ```

- [ ] Modele KNN (K-Nearest Neighbors) simplifie pour la classification d'images :
  - Pas de reseau de neurones complexe (trop lent sur mobile)
  - Utilisation de `@tensorflow-models/knn-classifier` + MobileNet pour l'extraction de features
  - Entrainement instantane (KNN n'a pas de phase d'entrainement longue)
- [ ] Systeme de datasets pre-construits :
  - Dataset "Fruits" : 30 images (fruits murs, pourris, cailloux)
  - Dataset "Animaux" : 30 images (chats, chiens, oiseaux)
  - Dataset "Formes" : 30 images (ronds, carres, triangles)
  - Dataset "Couleurs" : 30 images (rouges, bleus, verts)
- [ ] Visualisations pedagogiques :
  - Graphe de precision en temps reel (courbe qui monte)
  - Matrice de confusion simplifiee (tableau colore)
  - "Cerveau" de PotoBot qui s'illumine quand il apprend

### 6.2 - Composants d'interaction ML

- [ ] `<ImageClassifier>` : interface de classification d'images
  - Zone de tri (swipe gauche/droite ou drag-drop dans des categories)
  - Preview de l'image en grand
  - Label de la categorie
- [ ] `<DatasetViewer>` : visualiseur de dataset
  - Grille d'images avec labels
  - Indicateur de qualite des donnees
  - Compteur par categorie
- [ ] `<TrainingVisualizer>` : visualiseur d'entrainement
  - Barre de progression de l'entrainement
  - Courbe de precision animee
  - PotoBot qui "reflechit" pendant l'entrainement
- [ ] `<PredictionTester>` : testeur de prediction
  - Soumettre une image au modele
  - Afficher la prediction avec la confiance (en %)
  - Feedback : correct / incorrect
- [ ] `<ConfusionMatrixSimple>` : matrice de confusion visuelle
  - Version simplifiee adaptee aux enfants
  - Couleurs : vert (correct), rouge (erreur)
  - Icones au lieu de chiffres pour les plus jeunes

### 6.3 - Planete 2.1 : Les Donnees (Apprendre a regarder)

#### Mission 1 : "Le tri des fruits"

- [ ] Scene : jardin avec des fruits qui tombent
- [ ] L'enfant classe 15 images par swipe : fruit mur / fruit pourri / caillou
- [ ] Apres le tri, PotoBot est lache dans le jardin
- [ ] Si donnees bien triees : PotoBot ramasse correctement (score eleve)
- [ ] Si donnees mal triees : PotoBot ramasse n'importe quoi (score faible)
- [ ] Message pedagogique : "La qualite des donnees determine la qualite du resultat"
- [ ] Possibilite de recommencer le tri pour ameliorer le score

#### Mission 2 : "Les Faux Amis"

- [ ] Scene : galerie d'images ambigues
- [ ] 10 images presentees : certaines sont floues, mal cadrees, ou trompeuses
  - Un fruit rouge qui ressemble a une balle
  - Un caillou lisse qui ressemble a un oeuf
  - Une image floue impossible a identifier
- [ ] L'enfant doit identifier les images "pieges" qui pourraient tromper PotoBot
- [ ] Apres selection, test : le modele entraine avec/sans les pieges
- [ ] Comparaison visuelle des resultats
- [ ] Introduction au concept de biais dans les donnees

#### Mission 3 : "La bibliotheque de PotoBot"

- [ ] Scene : etagere de bibliotheque a organiser
- [ ] 30 images a classer en categories choisies par l'enfant
- [ ] L'enfant cree ses propres categories (2 a 5 categories)
- [ ] Il nomme les categories et y place les images
- [ ] Entrainement du classifieur sur les categories creees
- [ ] Test sur 5 images inedites
- [ ] Score = precision du classifieur

#### Projet 5 : "Mon classificateur d'animaux"

- [ ] L'enfant cree un modele qui distingue au moins 3 types d'animaux
- [ ] Il fournit au moins 10 exemples de chaque categorie (images fournies + camera)
- [ ] Entrainement et test du modele
- [ ] "Carnet de labo" : l'enfant note ses observations
- [ ] Possibilite d'ameliorer en ajoutant des exemples

### 6.4 - Planete 2.2 : La Reconnaissance (Voir comme une IA)

#### Mission 1 : "Qu'ont-ils en commun ?"

- [ ] Scene : series de 5 images affichees
- [ ] L'enfant doit trouver le point commun (couleur, forme, taille, vivant/non-vivant)
- [ ] 5 series progressives : couleur -> forme -> categorie -> abstrait -> combine
- [ ] Parallele avec l'IA : "C'est exactement ce que fait PotoBot quand il apprend !"
- [ ] QCM illustre pour chaque serie

#### Mission 2 : "Le robot detecteur"

- [ ] L'enfant entraine PotoBot a detecter si une image contient un chat ou non
- [ ] Phase 1 : fournir 20 exemples (10 chats, 10 non-chats)
- [ ] Phase 2 : entrainement visible (PotoBot "reflechit")
- [ ] Phase 3 : test sur 10 images inedites
- [ ] Affichage de la precision (ex: "PotoBot a bon 8 fois sur 10 !")
- [ ] Discussion : comment ameliorer ? Plus d'exemples ? Meilleurs exemples ?

#### Mission 3 : "Les faux positifs"

- [ ] PotoBot detecte des chats mais se trompe sur certaines images
- [ ] L'enfant identifie les erreurs : faux positifs (dit chat mais ce n'est pas un chat) et faux negatifs (dit pas chat mais c'est un chat)
- [ ] Explication visuelle : precision vs rappel (en langage enfant)
- [ ] L'enfant ameliore le modele en ajoutant 5 exemples cibles
- [ ] Re-test : la precision augmente

#### Projet 6 : "Mon detecteur de superhero"

- [ ] L'enfant entraine un classificateur binaire
- [ ] Peut utiliser ses propres dessins scannes (via camera)
- [ ] Ou des images fournies (dataset superhero/pas superhero)
- [ ] Test final avec classement de precision
- [ ] Partage du modele avec la classe

### 6.5 - Planete 2.3 : L'Entrainement (Muscler le cerveau de PotoBot)

#### Mission 1 : "Trop peu vs trop d'exemples"

- [ ] L'enfant entraine deux robots en parallele :
  - Robot A : 5 exemples seulement
  - Robot B : 50 exemples
- [ ] Test identique sur 10 images inedites
- [ ] Comparaison visuelle cote a cote des resultats
- [ ] Graphe de precision : Robot B >> Robot A
- [ ] Message : "Plus un modele voit d'exemples, mieux il apprend !"

#### Mission 2 : "Le robot confus"

- [ ] L'enfant entraine un modele avec des donnees trop similaires
  - Ex : que des chats noirs -> le modele rate les chats blancs
- [ ] Test sur des images variees : echec
- [ ] Explication de l'overfitting en langage enfant : "PotoBot a appris PAR COEUR au lieu de COMPRENDRE"
- [ ] L'enfant diversifie les donnees et re-entraine
- [ ] Amelioration visible

#### Mission 3 : "Le test d'examen"

- [ ] L'enfant separe ses 30 images en :
  - 20 images "cours" (entrainement)
  - 10 images "examen" (test)
- [ ] Entrainement sur les 20 images
- [ ] Test sur les 10 images "examen"
- [ ] Precision mesuree = la "vraie" precision du modele
- [ ] Introduction : "On ne teste jamais avec les memes exemples qu'on a utilise pour apprendre !"

#### Projet 7 : "Mon meilleur modele"

- [ ] L'enfant optimise un classifieur en iterant :
  1. Choisir la quantite de donnees
  2. Choisir la qualite/diversite des donnees
  3. Entrainer et tester
  4. Documenter dans un "carnet de labo"
- [ ] 3 essais minimum pour montrer l'amelioration
- [ ] Graphe d'evolution de la precision au fil des essais

## Tests requis pour validation

### Tests du moteur ML

```
T-6.1   SimpleClassifier.addExample() ajoute un exemple au dataset
T-6.2   SimpleClassifier.addExample() rejette une image invalide
T-6.3   SimpleClassifier.train() entraine le modele avec callback de progression
T-6.4   SimpleClassifier.train() echoue si moins de 2 categories
T-6.5   SimpleClassifier.train() echoue si une categorie a 0 exemple
T-6.6   SimpleClassifier.predict() retourne un label et une confiance
T-6.7   SimpleClassifier.predict() retourne une confiance entre 0 et 1
T-6.8   SimpleClassifier.getAccuracy() retourne un nombre entre 0 et 1
T-6.9   SimpleClassifier.reset() vide le dataset et le modele
T-6.10  Un modele avec plus d'exemples a une meilleure precision
T-6.11  Un modele avec des donnees diversifiees generalise mieux
```

### Tests des composants ML

```
T-6.12  ImageClassifier affiche l'image et les categories
T-6.13  ImageClassifier permet le swipe pour classer
T-6.14  ImageClassifier met a jour le compteur par categorie
T-6.15  DatasetViewer affiche toutes les images avec labels
T-6.16  DatasetViewer affiche le nombre d'images par categorie
T-6.17  TrainingVisualizer affiche la progression de l'entrainement
T-6.18  TrainingVisualizer met a jour la courbe de precision
T-6.19  PredictionTester soumet une image et affiche la prediction
T-6.20  PredictionTester affiche correct/incorrect apres feedback
T-6.21  ConfusionMatrixSimple affiche une grille correcte
```

### Tests des missions - Planete 2.1

```
T-6.22  Mission "Tri fruits" : le tri affecte la performance de PotoBot
T-6.23  Mission "Tri fruits" : bon tri -> score eleve
T-6.24  Mission "Tri fruits" : mauvais tri -> score faible
T-6.25  Mission "Faux amis" : les images ambigues sont identifiables
T-6.26  Mission "Faux amis" : retirer les pieges ameliore le modele
T-6.27  Mission "Bibliotheque" : l'enfant peut creer 2-5 categories
T-6.28  Mission "Bibliotheque" : le classifieur s'entraine sur les categories
T-6.29  Projet "Classificateur animaux" : au moins 3 categories requises
T-6.30  Projet "Classificateur animaux" : au moins 10 exemples par categorie
```

### Tests des missions - Planete 2.2

```
T-6.31  Mission "Point commun" : les 5 series ont une reponse correcte
T-6.32  Mission "Point commun" : le QCM valide la bonne reponse
T-6.33  Mission "Robot detecteur" : l'entrainement avec 20 images fonctionne
T-6.34  Mission "Robot detecteur" : le test sur 10 images produit un score
T-6.35  Mission "Faux positifs" : les erreurs sont identifiables
T-6.36  Mission "Faux positifs" : ajouter 5 exemples ameliore la precision
T-6.37  Projet "Detecteur superhero" : classificateur binaire fonctionne
```

### Tests des missions - Planete 2.3

```
T-6.38  Mission "Trop peu vs trop" : Robot A (5 ex) < Robot B (50 ex)
T-6.39  Mission "Robot confus" : donnees non diversifiees -> echec sur nouveaute
T-6.40  Mission "Robot confus" : diversifier les donnees ameliore le resultat
T-6.41  Mission "Test examen" : la separation train/test fonctionne
T-6.42  Mission "Test examen" : la precision test est calculee correctement
T-6.43  Projet "Meilleur modele" : 3 essais minimum sont enregistres
T-6.44  Projet "Meilleur modele" : le graphe d'evolution est genere
```

### Tests d'integration

```
T-6.45  Completer Galaxie 1 debloque Galaxie 2
T-6.46  La progression ML est sauvegardee correctement
T-6.47  Les datasets sont charges depuis le stockage sans lag
T-6.48  TensorFlow.js fonctionne cote client (pas de serveur)
T-6.49  Les predictions sont < 2 secondes sur un appareil moyen
T-6.50  Les modeles sont sauvegardes localement entre les sessions
```

## Criteres d'acceptation

- [ ] Les 12 activites de la Galaxie 2 sont jouables
- [ ] TensorFlow.js fonctionne en client-side sans latence excessive
- [ ] L'entrainement est visualise de facon pedagogique
- [ ] L'enfant comprend l'impact des donnees sur le modele
- [ ] Les concepts de precision, biais, overfitting sont illustres visuellement
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 50 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.6.0`
