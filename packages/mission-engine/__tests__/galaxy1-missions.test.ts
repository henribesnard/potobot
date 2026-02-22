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

describe('Galaxy 1 mission validation rules', () => {
  // T-5.33 Mission "Reveille PotoBot" : l'ordre correct est valide
  it('T-5.33 valide le bon ordre de reveil', () => {
    const result = runMission(1, 11, 1, {
      sequence: ['wake_up', 'wash', 'eat', 'dress', 'brush_teeth'],
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.34 Mission "Reveille PotoBot" : un ordre incorrect est rejete
  it('T-5.34 rejette un ordre incorrect de reveil', () => {
    const result = runMission(1, 11, 1, {
      sequence: ['eat', 'wake_up', 'wash', 'dress', 'brush_teeth'],
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.35 Mission "Guide PotoBot" : un chemin valide est accepte
  it('T-5.35 accepte un chemin valide sur grille', () => {
    const result = runMission(1, 11, 2, {
      path: ['up', 'up', 'up', 'right', 'right', 'up', 'right', 'right'],
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.36 Mission "Guide PotoBot" : un chemin avec collision est rejete
  it('T-5.36 rejette un chemin en collision', () => {
    const result = runMission(1, 11, 2, {
      path: ['right'],
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.37 Mission "Fabrique pizza" : les dependances sont respectees
  it('T-5.37 valide les dependances pizza', () => {
    const result = runMission(1, 11, 3, {
      sequence: ['spread_dough', 'add_sauce', 'add_cheese', 'add_toppings', 'bake', 'slice'],
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.38 Mission "Fabrique pizza" : une dependance violee est detectee
  it('T-5.38 detecte dependances violees pizza', () => {
    const result = runMission(1, 11, 3, {
      sequence: ['add_cheese', 'spread_dough', 'add_sauce', 'add_toppings', 'bake', 'slice'],
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.39 Projet "Matinee parfaite" : accepte 5+ blocs
  it('T-5.39 accepte 5 blocs ou plus pour projet matinee', () => {
    const result = runMission(1, 11, 4, {
      sequence: ['wake_up', 'wash', 'eat', 'dress', 'play'],
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.40 Projet "Matinee parfaite" : rejette moins de 5 blocs
  it('T-5.40 rejette moins de 5 blocs pour projet matinee', () => {
    const result = runMission(1, 11, 4, {
      sequence: ['wake_up', 'eat', 'play'],
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.41 Mission "Meteo" : SI pluie ALORS parapluie est correct
  it('T-5.41 valide pluie -> parapluie', () => {
    const result = runMission(1, 12, 1, {
      conditions: { rain: 'umbrella', sun: 'glasses', snow: 'coat' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.42 Mission "Meteo" : SI soleil ALORS lunettes est correct
  it('T-5.42 valide soleil -> lunettes', () => {
    const result = runMission(1, 12, 1, {
      conditions: { rain: 'umbrella', sun: 'glasses', snow: 'coat' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.43 Mission "Gardien" : bonne cle ouvre la porte
  it('T-5.43 valide bonne cle pour gardien', () => {
    const result = runMission(1, 12, 2, {
      conditions: { red_key: 'open', blue_key: 'deny', no_key: 'deny' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.44 Mission "Gardien" : mauvaise cle refuse l'acces
  it('T-5.44 refuse mauvaise cle pour gardien', () => {
    const result = runMission(1, 12, 2, {
      conditions: { red_key: 'open', blue_key: 'open', no_key: 'deny' },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.45 Mission "Tri frigo" : fruit -> bac fruits est correct
  it('T-5.45 valide fruit -> bac fruits', () => {
    const result = runMission(1, 12, 3, {
      conditions: { fruit: 'fruit_bin', vegetable: 'vegetable_bin', other: 'trash' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.46 Mission "Tri frigo" : legume -> bac legumes est correct
  it('T-5.46 valide legume -> bac legumes', () => {
    const result = runMission(1, 12, 3, {
      conditions: { fruit: 'fruit_bin', vegetable: 'vegetable_bin', other: 'trash' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.47 Mission "Tri frigo" : autre -> poubelle est correct
  it('T-5.47 valide autre -> poubelle', () => {
    const result = runMission(1, 12, 3, {
      conditions: { fruit: 'fruit_bin', vegetable: 'vegetable_bin', other: 'trash' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.48 Projet "Robot gardien" : au moins 3 conditions sont creees
  it('T-5.48 exige au moins 3 conditions dans projet gardien', () => {
    const success = runMission(1, 12, 4, {
      conditions: ['friend_open', 'unknown_alert', 'parent_open'],
    });
    const failure = runMission(1, 12, 4, {
      conditions: ['friend_open', 'unknown_alert'],
    });
    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });

  // T-5.49 Mission "Danse" : la boucle execute N repetitions
  it('T-5.49 valide repetition de danse', () => {
    const result = runMission(1, 13, 1, {
      loop: {
        pattern: ['arms', 'legs', 'head'],
        repeat: 3,
        expanded: ['arms', 'legs', 'head', 'arms', 'legs', 'head', 'arms', 'legs', 'head'],
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.50 Mission "Danse" : la danse correspond au modele
  it('T-5.50 rejette une danse hors modele', () => {
    const result = runMission(1, 13, 1, {
      loop: {
        pattern: ['arms', 'head'],
        repeat: 3,
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.51 Mission "Jardin" : boucle "repete 8 fois" plante 8 graines
  it('T-5.51 valide boucle jardin repete 8 fois', () => {
    const result = runMission(1, 13, 2, {
      loop: { pattern: ['plant'], repeat: 8, useLoop: true },
      sequence: [],
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.52 Mission "Jardin" : solution sans boucle acceptee mais score inferieur
  it('T-5.52 accepte sans boucle mais penalise le score', () => {
    const loopSolution = runMission(1, 13, 2, {
      loop: { pattern: ['plant'], repeat: 8, useLoop: true },
      sequence: [],
    });
    const expandedSolution = runMission(1, 13, 2, {
      loop: { pattern: [], repeat: 0, useLoop: false },
      sequence: ['plant', 'plant', 'plant', 'plant', 'plant', 'plant', 'plant', 'plant'],
    });

    expect(expandedSolution.validation.success).toBe(true);
    expect(expandedSolution.score.score).toBeLessThan(loopSolution.score.score);
  });

  // T-5.53 Mission "Alarme" : boucle while fonctionne tant que condition vraie
  it('T-5.53 valide boucle while alarme', () => {
    const result = runMission(1, 13, 3, {
      whileLoop: {
        condition: 'thief_present',
        action: 'ring_alarm',
        stopCondition: 'thief_absent',
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.54 Mission "Alarme" : la boucle s'arrete quand condition fausse
  it('T-5.54 rejette while sans condition d arret', () => {
    const result = runMission(1, 13, 3, {
      whileLoop: {
        condition: 'thief_present',
        action: 'ring_alarm',
        stopCondition: 'never',
      },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.55 Projet "Patterns" : le motif se repete correctement
  it('T-5.55 valide repetition du motif', () => {
    const result = runMission(1, 13, 4, {
      loop: { pattern: ['square', 'circle'], repeat: 4 },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.56 Mission "Score" : variable s'incremente a chaque fruit
  it('T-5.56 valide increment de score', () => {
    const result = runMission(1, 14, 1, {
      variables: { scoreIncrement: 1, collectedFruits: 4, finalScore: 4 },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.57 Mission "Score" : score final correspond au nombre de fruits
  it('T-5.57 rejette score final incorrect', () => {
    const result = runMission(1, 14, 1, {
      variables: { scoreIncrement: 1, collectedFruits: 4, finalScore: 3 },
    });
    expect(result.validation.success).toBe(false);
  });

  // T-5.58 Mission "Energie" : courir reduit l'energie
  it('T-5.58 valide regle courir -2 energie', () => {
    const result = runMission(1, 14, 2, {
      variables: {
        runDelta: -2,
        eatDelta: 5,
        sleepDelta: 10,
        energyStart: 10,
        events: ['run'],
        finalEnergy: 8,
        gameOver: false,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.59 Mission "Energie" : manger augmente l'energie
  it('T-5.59 valide regle manger +5 energie', () => {
    const result = runMission(1, 14, 2, {
      variables: {
        runDelta: -2,
        eatDelta: 5,
        sleepDelta: 10,
        energyStart: 10,
        events: ['eat'],
        finalEnergy: 15,
        gameOver: false,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.60 Mission "Energie" : energie <= 0 declanche game over
  it('T-5.60 valide game over quand energie <= 0', () => {
    const result = runMission(1, 14, 2, {
      variables: {
        runDelta: -2,
        eatDelta: 5,
        sleepDelta: 10,
        energyStart: 2,
        events: ['run'],
        finalEnergy: 0,
        gameOver: true,
      },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.61 Mission "Mot de passe" : bonne entree ouvre la porte
  it('T-5.61 valide ouverture sur bon mot de passe', () => {
    const result = runMission(1, 14, 3, {
      variables: { password: '1234', input: '1234', onMatch: 'open', onMismatch: 'block' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.62 Mission "Mot de passe" : mauvaise entree bloque
  it('T-5.62 valide blocage sur mauvaise entree', () => {
    const result = runMission(1, 14, 3, {
      variables: { password: '1234', input: '9999', onMatch: 'open', onMismatch: 'block' },
    });
    expect(result.validation.success).toBe(true);
  });

  // T-5.63 Projet "Mini-jeu" : score + boucle + condition de fin
  it('T-5.63 exige score, boucle et condition de fin', () => {
    const success = runMission(1, 14, 4, {
      variables: { scoreVariable: 'score', loopType: 'while', endCondition: 'score >= 10' },
    });
    const failure = runMission(1, 14, 4, {
      variables: { scoreVariable: 'score', loopType: '', endCondition: '' },
    });
    expect(success.validation.success).toBe(true);
    expect(failure.validation.success).toBe(false);
  });
});
