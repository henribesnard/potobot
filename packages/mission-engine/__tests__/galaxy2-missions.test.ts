import { MissionEngine, getMissionDefinition } from '../src';

function runMission(
  galaxyId: number,
  planetId: number,
  missionId: number,
  solution: Record<string, unknown>,
) {
  const definition = getMissionDefinition(galaxyId, planetId, missionId);
  if (!definition) {
    throw new Error(`Mission introuvable ${galaxyId}-${planetId}-${missionId}`);
  }

  const engine = new MissionEngine();
  engine.load(definition);
  engine.executeAction({ type: 'set-solution', payload: solution });
  const validation = engine.validate();
  const score = engine.getScore();
  return { validation, score };
}

describe('Galaxy 2 mission validation rules', () => {
  // T-6.22 Mission "Tri fruits" : le tri affecte la performance de PotoBot
  it('T-6.22 le tri influence la performance', () => {
    const good = runMission(2, 21, 1, {
      ml: {
        sortedCount: 15,
        correctlySortedCount: 14,
        categoryCounts: { fruit_mur: 5, fruit_pourri: 5, caillou: 5 },
      },
    });
    const average = runMission(2, 21, 1, {
      ml: {
        sortedCount: 15,
        correctlySortedCount: 10,
        categoryCounts: { fruit_mur: 5, fruit_pourri: 5, caillou: 5 },
      },
    });

    expect(good.validation.success).toBe(true);
    expect(average.validation.success).toBe(true);
    expect(good.score.score).toBeGreaterThan(average.score.score);
  });

  // T-6.23 Mission "Tri fruits" : bon tri -> score eleve
  it('T-6.23 bon tri donne un score eleve', () => {
    const result = runMission(2, 21, 1, {
      ml: {
        sortedCount: 15,
        correctlySortedCount: 15,
        categoryCounts: { fruit_mur: 5, fruit_pourri: 5, caillou: 5 },
      },
    });
    expect(result.validation.success).toBe(true);
    expect(result.score.score).toBeGreaterThanOrEqual(80);
  });

  // T-6.24 Mission "Tri fruits" : mauvais tri -> score faible
  it('T-6.24 mauvais tri donne un score faible', () => {
    const result = runMission(2, 21, 1, {
      ml: {
        sortedCount: 15,
        correctlySortedCount: 4,
        categoryCounts: { fruit_mur: 5, fruit_pourri: 5, caillou: 5 },
      },
    });
    expect(result.validation.success).toBe(false);
    expect(result.score.score).toBe(0);
  });

  // T-6.25 Mission "Faux amis" : les images ambigues sont identifiables
  it('T-6.25 les images pieges sont identifiees', () => {
    const result = runMission(2, 21, 2, {
      ml: {
        trapIdsFound: ['trap-1', 'trap-2', 'trap-3'],
        accuracyBefore: 0.51,
        accuracyAfter: 0.76,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.26 Mission "Faux amis" : retirer les pieges ameliore le modele
  it('T-6.26 retirer les pieges ameliore la precision', () => {
    const success = runMission(2, 21, 2, {
      ml: {
        trapIdsFound: ['trap-1', 'trap-2', 'trap-3'],
        accuracyBefore: 0.48,
        accuracyAfter: 0.8,
      },
    });
    const failure = runMission(2, 21, 2, {
      ml: {
        trapIdsFound: ['trap-1'],
        accuracyBefore: 0.48,
        accuracyAfter: 0.48,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-6.27 Mission "Bibliotheque" : l'enfant peut creer 2-5 categories
  it('T-6.27 bibliotheque valide 2 a 5 categories', () => {
    const success = runMission(2, 21, 3, {
      ml: {
        customCategories: ['animaux', 'objets', 'plantes'],
        placedCount: 30,
        trained: true,
      },
    });
    const failure = runMission(2, 21, 3, {
      ml: {
        customCategories: ['animaux'],
        placedCount: 30,
        trained: true,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-6.28 Mission "Bibliotheque" : le classifieur s'entraine sur les categories
  it('T-6.28 bibliotheque exige un entrainement', () => {
    const success = runMission(2, 21, 3, {
      ml: {
        customCategories: ['A', 'B'],
        placedCount: 30,
        trained: true,
      },
    });
    const failure = runMission(2, 21, 3, {
      ml: {
        customCategories: ['A', 'B'],
        placedCount: 30,
        trained: false,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-6.29 Projet "Classificateur animaux" : au moins 3 categories requises
  it('T-6.29 projet animaux exige 3 categories', () => {
    const success = runMission(2, 21, 4, {
      ml: {
        categoryCounts: { chat: 12, chien: 11, oiseau: 10 },
        labNotes: 'Essai 1',
      },
    });
    const failure = runMission(2, 21, 4, {
      ml: {
        categoryCounts: { chat: 12, chien: 11 },
        labNotes: 'Essai 1',
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-6.30 Projet "Classificateur animaux" : au moins 10 exemples par categorie
  it('T-6.30 projet animaux exige 10 exemples par categorie', () => {
    const result = runMission(2, 21, 4, {
      ml: {
        categoryCounts: { chat: 10, chien: 10, oiseau: 9 },
        labNotes: 'Essai 2',
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-6.31 Mission "Point commun" : les 5 series ont une reponse correcte
  it('T-6.31 point commun valide les 5 series', () => {
    const result = runMission(2, 22, 1, {
      ml: {
        answers: ['couleur', 'forme', 'categorie', 'abstrait', 'combine'],
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.32 Mission "Point commun" : le QCM valide la bonne reponse
  it('T-6.32 point commun rejette un QCM faux', () => {
    const result = runMission(2, 22, 1, {
      ml: {
        answers: ['couleur', 'forme', 'categorie', 'abstrait', 'taille'],
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-6.33 Mission "Robot detecteur" : l'entrainement avec 20 images fonctionne
  it('T-6.33 robot detecteur valide entrainement 20 images', () => {
    const result = runMission(2, 22, 2, {
      ml: {
        trainChat: 10,
        trainNotChat: 10,
        testTotal: 10,
        testCorrect: 7,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.34 Mission "Robot detecteur" : le test sur 10 images produit un score
  it('T-6.34 robot detecteur produit un score', () => {
    const result = runMission(2, 22, 2, {
      ml: {
        trainChat: 10,
        trainNotChat: 10,
        testTotal: 10,
        testCorrect: 8,
      },
    });
    expect(result.validation.success).toBe(true);
    expect(result.score.score).toBeGreaterThan(0);
  });

  // T-6.35 Mission "Faux positifs" : les erreurs sont identifiables
  it('T-6.35 faux positifs identifie les erreurs', () => {
    const result = runMission(2, 22, 3, {
      ml: {
        falsePositives: 2,
        falseNegatives: 1,
        targetedExamplesAdded: 5,
        accuracyBefore: 0.6,
        accuracyAfter: 0.78,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.36 Mission "Faux positifs" : ajouter 5 exemples ameliore la precision
  it('T-6.36 faux positifs exige 5 exemples cibles', () => {
    const success = runMission(2, 22, 3, {
      ml: {
        falsePositives: 2,
        falseNegatives: 1,
        targetedExamplesAdded: 5,
        accuracyBefore: 0.6,
        accuracyAfter: 0.82,
      },
    });
    const failure = runMission(2, 22, 3, {
      ml: {
        falsePositives: 2,
        falseNegatives: 1,
        targetedExamplesAdded: 3,
        accuracyBefore: 0.6,
        accuracyAfter: 0.82,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-6.37 Projet "Detecteur superhero" : classificateur binaire fonctionne
  it('T-6.37 detecteur superhero binaire valide', () => {
    const result = runMission(2, 22, 4, {
      ml: {
        binaryLabels: ['superhero', 'not_superhero'],
        examplesPerLabel: { superhero: 12, not_superhero: 13 },
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.38 Mission "Trop peu vs trop" : Robot A (5 ex) < Robot B (50 ex)
  it('T-6.38 comparison robot A/B valide', () => {
    const result = runMission(2, 23, 1, {
      ml: {
        robotAExamples: 5,
        robotBExamples: 50,
        robotAScore: 0.42,
        robotBScore: 0.85,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.39 Mission "Robot confus" : donnees non diversifiees -> echec sur nouveaute
  it('T-6.39 robot confus echec si pas de diversification', () => {
    const result = runMission(2, 23, 2, {
      ml: {
        diversityBefore: 0.2,
        diversityAfter: 0.2,
        accuracyBefore: 0.7,
        accuracyAfter: 0.55,
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-6.40 Mission "Robot confus" : diversifier les donnees ameliore le resultat
  it('T-6.40 robot confus reussit apres diversification', () => {
    const result = runMission(2, 23, 2, {
      ml: {
        diversityBefore: 0.2,
        diversityAfter: 0.75,
        accuracyBefore: 0.52,
        accuracyAfter: 0.81,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.41 Mission "Test examen" : la separation train/test fonctionne
  it('T-6.41 test examen valide separation train/test', () => {
    const result = runMission(2, 23, 3, {
      ml: {
        trainCount: 20,
        testCount: 10,
        testAccuracy: 0.78,
        usedSeparateSets: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-6.42 Mission "Test examen" : la precision test est calculee correctement
  it('T-6.42 test examen rejette une precision invalide', () => {
    const result = runMission(2, 23, 3, {
      ml: {
        trainCount: 20,
        testCount: 10,
        testAccuracy: 1.4,
        usedSeparateSets: true,
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-6.43 Projet "Meilleur modele" : 3 essais minimum sont enregistres
  it('T-6.43 meilleur modele exige 3 essais minimum', () => {
    const result = runMission(2, 23, 4, {
      ml: {
        experiments: [{ accuracy: 0.5 }, { accuracy: 0.68 }],
        graphPoints: [0.5, 0.68],
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-6.44 Projet "Meilleur modele" : le graphe d'evolution est genere
  it("T-6.44 meilleur modele valide l'evolution avec graphe", () => {
    const result = runMission(2, 23, 4, {
      ml: {
        experiments: [{ accuracy: 0.5 }, { accuracy: 0.66 }, { accuracy: 0.82 }],
        graphPoints: [0.5, 0.66, 0.82],
      },
    });
    expect(result.validation.success).toBe(true);
  });
});
