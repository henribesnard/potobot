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

describe('Galaxy 3 mission validation rules', () => {
  // T-7.32 Mission "Premiere lecon" : recompenser la bonne direction ameliore PotoBot
  it('T-7.32 premiere lecon valide les bonnes recompenses', () => {
    const result = runMission(3, 31, 1, {
      rl: {
        positiveRewardsGiven: 12,
        treasureReachedCount: 1,
        improvedPolicy: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.33 Mission "Premiere lecon" : PotoBot finit par atteindre le tresor
  it('T-7.33 premiere lecon atteint le tresor', () => {
    const result = runMission(3, 31, 1, {
      rl: {
        positiveRewardsGiven: 20,
        treasureReachedCount: 3,
        improvedPolicy: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.34 Mission "Mauvaises recompenses" : PotoBot apprend le mauvais comportement
  it('T-7.34 mauvaises recompenses apprennent un mauvais comportement', () => {
    const result = runMission(3, 31, 2, {
      rl: {
        negativeAlignment: true,
        movesAwayFromTreasure: 6,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.35 Mission "Mauvaises recompenses" : le resultat est l'inverse de l'attendu
  it("T-7.35 mauvaises recompenses inversent l'objectif", () => {
    const result = runMission(3, 31, 2, {
      rl: {
        negativeAlignment: true,
        movesAwayFromTreasure: 8,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.36 Mission "Systeme de points" : valeurs de recompense changent la strategie
  it('T-7.36 systeme de points change la strategie', () => {
    const result = runMission(3, 31, 3, {
      rl: {
        rewardConfig: { treasure: 10, move: 1, wall: -6 },
        strategyChanged: true,
        avoidWalls: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.37 Mission "Systeme de points" : -10 mur fait eviter les murs
  it('T-7.37 malus mur fort fait eviter les murs', () => {
    const result = runMission(3, 31, 3, {
      rl: {
        rewardConfig: { treasure: 10, move: 1, wall: -10 },
        strategyChanged: true,
        avoidWalls: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.38 Projet "Dresseur" : le labyrinthe personnalise fonctionne
  it('T-7.38 projet dresseur valide le labyrinthe personnalise', () => {
    const result = runMission(3, 31, 4, {
      rl: {
        mazeSaved: true,
        difficultyLevels: 3,
        converged: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.39 Projet "Dresseur" : PotoBot s'entraine et converge
  it('T-7.39 projet dresseur converge', () => {
    const result = runMission(3, 31, 4, {
      rl: {
        mazeSaved: true,
        difficultyLevels: 4,
        converged: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.40 Mission "Piege" : patience faible -> chemin court
  it('T-7.40 patience faible donne chemin court', () => {
    const result = runMission(3, 32, 1, {
      rl: {
        patience: 0.2,
        chosenPath: 'short',
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.41 Mission "Piege" : patience elevee -> chemin long
  it('T-7.41 patience elevee donne chemin long', () => {
    const result = runMission(3, 32, 1, {
      rl: {
        patience: 0.8,
        chosenPath: 'long',
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.42 Mission "Danger" : PotoBot apprend a contourner les penalites
  it('T-7.42 danger contourne les penalites', () => {
    const result = runMission(3, 32, 2, {
      rl: {
        avoidedPenalties: true,
        safePathLength: 5,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.43 Mission "Memoire" : la Q-Table se remplit au fil des episodes
  it('T-7.43 memoire remplit la Q-Table', () => {
    const result = runMission(3, 32, 3, {
      rl: {
        qCellsFilled: 12,
        episodesRun: 12,
        optimalPathFound: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.44 Mission "Memoire" : la Q-Table remplie donne un chemin optimal
  it('T-7.44 memoire donne un chemin optimal', () => {
    const result = runMission(3, 32, 3, {
      rl: {
        qCellsFilled: 16,
        episodesRun: 20,
        optimalPathFound: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.45 Projet "Grande course" : les 3 niveaux sont jouables
  it('T-7.45 grande course exige 3 niveaux', () => {
    const result = runMission(3, 32, 4, {
      rl: {
        levelsPlayed: 3,
        metricsRecorded: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.46 Projet "Grande course" : les metriques sont enregistrees
  it('T-7.46 grande course exige des metriques', () => {
    const success = runMission(3, 32, 4, {
      rl: {
        levelsPlayed: 3,
        metricsRecorded: true,
      },
    });
    const failure = runMission(3, 32, 4, {
      rl: {
        levelsPlayed: 3,
        metricsRecorded: false,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-7.47 Mission "Robot injuste" : les recompenses biaisees creent une inegalite
  it('T-7.47 robot injuste detecte une inegalite', () => {
    const result = runMission(3, 33, 1, {
      rl: {
        biasedDistribution: true,
        rebalancedDistribution: false,
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-7.48 Mission "Robot injuste" : reprogrammer corrige l'inegalite
  it('T-7.48 robot injuste corrige l inegalite', () => {
    const result = runMission(3, 33, 1, {
      rl: {
        biasedDistribution: true,
        rebalancedDistribution: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.49 Mission "Qui decide" : les 3 questions sont presentees
  it('T-7.49 qui decide presente 3 questions', () => {
    const result = runMission(3, 33, 2, {
      rl: {
        answers: ['programmeur', 'donnees_variees', 'pas_mechant'],
        responsesSaved: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.50 Mission "Qui decide" : les reponses sont enregistrees
  it('T-7.50 qui decide enregistre les reponses', () => {
    const success = runMission(3, 33, 2, {
      rl: {
        answers: ['programmeur', 'donnees_variees', 'pas_mechant'],
        responsesSaved: true,
      },
    });
    const failure = runMission(3, 33, 2, {
      rl: {
        answers: ['programmeur'],
        responsesSaved: false,
      },
    });

    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-7.51 Mission "IA bienveillante" : la validation par le jury fonctionne
  it('T-7.51 IA bienveillante validee par le jury', () => {
    const result = runMission(3, 33, 3, {
      rl: {
        juryQuestionsAsked: 3,
        validated: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.52 Mission "IA bienveillante" : les 3 questions du jury sont posees
  it('T-7.52 IA bienveillante pose 3 questions du jury', () => {
    const result = runMission(3, 33, 3, {
      rl: {
        juryQuestionsAsked: 3,
        validated: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.53 Projet "IA responsable" : le poster est genere avec au moins 3 sections
  it('T-7.53 IA responsable genere un poster avec 3 sections', () => {
    const result = runMission(3, 33, 4, {
      rl: {
        posterSections: 3,
        celebrationTriggered: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-7.54 Projet "IA responsable" : la celebration finale se declenche
  it('T-7.54 IA responsable declenche la celebration finale', () => {
    const result = runMission(3, 33, 4, {
      rl: {
        posterSections: 4,
        celebrationTriggered: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });
});
