# Etape 2 - Design System & App Shell Frontend

**Version : v0.2.0**
**Branche : `feature/etape-2-design-system`**
**Prerequis : v0.1.0**

## Objectif

Creer le design system complet de PotoBot (composants UI reutilisables, theming, typographie, couleurs) et l'app shell (navigation, layout de base). A la fin de cette etape, l'application a une identite visuelle coherente et une navigation fonctionnelle, meme si les ecrans sont encore vides.

## Livrables

### 2.1 - Theming & Tokens de design

- [ ] Fichier `packages/ui/src/theme/colors.ts` :
  ```typescript
  export const colors = {
    primary: '#7C3AED', // Violet - couleur signature
    secondary: '#0D9488', // Teal - connaissance, ML
    warning: '#F59E0B', // Jaune ambre - recompenses, XP
    alert: '#EA580C', // Orange corail - attention
    success: '#16A34A', // Vert - validation
    background: {
      dark: '#1A1A2E', // Fond sombre (mode par defaut)
      light: '#F8FAFC', // Fond clair (mode scolaire)
    },
    text: {
      dark: '#FFFFFF',
      light: '#1E293B',
      muted: '#94A3B8',
    },
  };
  ```
- [ ] Fichier `packages/ui/src/theme/typography.ts` :
  - Font families : Baloo2 (titres/boutons), Nunito (corps)
  - Echelle typographique : h1 (32px), h2 (24px), h3 (20px), body (16px), caption (14px)
  - Taille minimum mobile : 16px
- [ ] Fichier `packages/ui/src/theme/spacing.ts` :
  - Echelle : xs(4), sm(8), md(16), lg(24), xl(32), xxl(48)
- [ ] Fichier `packages/ui/src/theme/shadows.ts`
- [ ] Fichier `packages/ui/src/theme/animations.ts` :
  - Durations et easing standards pour les transitions
- [ ] ThemeProvider React Context avec support dark/light mode

### 2.2 - Composants atomiques

- [ ] `<PotoText>` : composant texte avec variantes (h1, h2, h3, body, caption)
- [ ] `<PotoButton>` : bouton avec variantes (primary, secondary, ghost, icon)
  - Taille minimum touch target : 48x48px
  - Animation de pression (scale down)
  - Support de l'icone a gauche/droite
- [ ] `<PotoCard>` : carte avec ombre et border-radius arrondis
- [ ] `<PotoAvatar>` : avatar rond pour les PotoBots et les joueurs
- [ ] `<PotoIcon>` : wrapper d'icones SVG avec taille et couleur configurables
- [ ] `<PotoProgressBar>` : barre de progression animee
- [ ] `<PotoStarRating>` : affichage 0-3 etoiles (avec animation de gain)
- [ ] `<PotoBadge>` : badge de notification / compteur
- [ ] `<PotoModal>` : modal plein ecran adapte enfants (gros bouton fermer)
- [ ] `<PotoInput>` : champ de saisie simplifie (gros, colore, pictogrammes)
- [ ] `<PotoLoader>` : animation de chargement (PotoBot qui danse)

### 2.3 - Composants composes

- [ ] `<MissionCard>` : carte de mission avec etat (locked/unlocked/completed/stars)
- [ ] `<PlanetNode>` : noeud de planete sur la carte du parcours
- [ ] `<GalaxyHeader>` : header de galaxie avec titre, icone et progression
- [ ] `<XpBar>` : barre d'XP avec le niveau actuel et l'animation de gain
- [ ] `<StreakIndicator>` : indicateur de streak quotidien avec flamme animee
- [ ] `<PotoBotDisplay>` : affichage du PotoBot avec ses accessoires
  - Support des animations idle (clignement, balancement)
  - Rendu des accessoires (chapeau, lunettes, antenne, couleur)

### 2.4 - Animations Lottie

- [ ] Animation placeholder "PotoBot idle" (clignement + balancement)
- [ ] Animation placeholder "PotoBot happy" (succes)
- [ ] Animation placeholder "PotoBot sad" (erreur)
- [ ] Animation placeholder "PotoBot thinking" (chargement)
- [ ] Animation placeholder "etoiles" (gain d'etoiles)
- [ ] Animation placeholder "XP gain" (particules montantes)

> Note : Les animations sont des placeholders avec des formes simples. Les animations finales seront creees par un motion designer.

### 2.5 - App Shell & Navigation

- [ ] Configurer `expo-router` avec la structure de fichiers :
  ```
  app/
    (auth)/
      login.tsx
      register.tsx
    (app)/
      _layout.tsx          # Layout avec bottom tab bar
      index.tsx            # Dashboard (accueil)
      adventure/
        index.tsx          # Carte des galaxies
        [galaxyId]/
          index.tsx        # Planetes d'une galaxie
          [planetId]/
            index.tsx      # Missions d'une planete
            [missionId].tsx # Ecran de mission
      projects/
        index.tsx          # Mes projets
      profile/
        index.tsx          # Profil et stats
    _layout.tsx            # Root layout
  ```
- [ ] Bottom Tab Bar avec 4 onglets :
  - Accueil (icone maison)
  - Aventure (icone fusee)
  - Mes Projets (icone etoile)
  - Profil (icone PotoBot)
- [ ] Chaque onglet a un ecran placeholder avec le titre
- [ ] La tab bar est masquee pendant les missions (prop `tabBarStyle: { display: 'none' }`)
- [ ] Transitions animees entre les ecrans

### 2.6 - Storybook (optionnel mais recommande)

- [ ] Configurer `@storybook/react-native`
- [ ] Story pour chaque composant atomique
- [ ] Story pour chaque composant compose

## Tests requis pour validation

### Tests de composants (React Native Testing Library)

```
T-2.1   PotoText affiche le texte fourni
T-2.2   PotoText applique la variante h1 (fontSize 32)
T-2.3   PotoText applique la variante body (fontSize 16)
T-2.4   PotoText utilise la police Baloo2 pour les titres
T-2.5   PotoText utilise la police Nunito pour le corps
T-2.6   PotoButton affiche le label
T-2.7   PotoButton appelle onPress quand il est presse
T-2.8   PotoButton est desactive quand disabled=true
T-2.9   PotoButton a un touch target >= 48x48
T-2.10  PotoButton applique la variante primary (couleur violette)
T-2.11  PotoCard rend ses children
T-2.12  PotoAvatar affiche l'image source fournie
T-2.13  PotoAvatar affiche un placeholder si pas d'image
T-2.14  PotoProgressBar affiche la progression correcte (50%)
T-2.15  PotoProgressBar affiche 0% sans debordement
T-2.16  PotoProgressBar affiche 100% sans debordement
T-2.17  PotoStarRating affiche 0 etoiles pleines pour score 0
T-2.18  PotoStarRating affiche 3 etoiles pleines pour score 3
T-2.19  PotoBadge affiche le nombre fourni
T-2.20  PotoModal s'affiche quand visible=true
T-2.21  PotoModal se ferme quand on appuie sur le bouton fermer
T-2.22  PotoInput affiche la valeur
T-2.23  PotoInput appelle onChangeText quand le texte change
T-2.24  PotoLoader est visible quand loading=true
```

### Tests du theme

```
T-2.25  ThemeProvider fournit les couleurs du mode sombre par defaut
T-2.26  ThemeProvider bascule en mode clair quand demande
T-2.27  Les couleurs primary/secondary/warning/alert/success sont correctes
T-2.28  Les tailles typographiques respectent l'echelle definie
T-2.29  Le spacing respecte l'echelle definie (xs=4, sm=8, md=16...)
```

### Tests de navigation

```
T-2.30  La tab bar affiche 4 onglets
T-2.31  Cliquer sur "Accueil" navigue vers l'ecran dashboard
T-2.32  Cliquer sur "Aventure" navigue vers la carte
T-2.33  Cliquer sur "Mes Projets" navigue vers les projets
T-2.34  Cliquer sur "Profil" navigue vers le profil
T-2.35  La tab bar est visible sur les ecrans principaux
T-2.36  La navigation back fonctionne entre les ecrans
```

### Tests de composants composes

```
T-2.37  MissionCard affiche l'etat "locked" avec un cadenas
T-2.38  MissionCard affiche l'etat "completed" avec les etoiles
T-2.39  MissionCard n'est pas cliquable quand locked
T-2.40  XpBar affiche le niveau correct
T-2.41  XpBar affiche le pourcentage de progression vers le niveau suivant
T-2.42  PotoBotDisplay rend le robot avec la couleur choisie
T-2.43  PotoBotDisplay rend les accessoires actifs
```

### Tests d'accessibilite

```
T-2.44  Tous les boutons ont un accessibilityLabel
T-2.45  Tous les images ont un accessibilityLabel
T-2.46  Le contraste texte/fond respecte le ratio WCAG AA (4.5:1)
T-2.47  Les touch targets sont >= 48x48 sur tous les elements interactifs
```

## Criteres d'acceptation

- [ ] Le design system est documente dans `packages/ui/`
- [ ] Tous les composants atomiques sont implementes et testes
- [ ] Les composants composes cles sont implementes et testes
- [ ] La navigation fonctionne avec les 4 onglets
- [ ] Le theming dark/light fonctionne
- [ ] Les animations Lottie placeholder sont integrees
- [ ] L'app compile et s'affiche correctement sur iOS et Android
- [ ] Tous les tests passent avec couverture >= 80%

## Definition of Done

1. 47 tests passent
2. Couverture >= 80%
3. CI verte
4. Merge dans `develop`, tag `v0.2.0`
