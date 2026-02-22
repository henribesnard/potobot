import { MissionEngine } from '../src';
import type { MissionDefinition, ValidationResult } from '../src';

const sampleMissionDefinition: MissionDefinition = {
  id: 'test-sequence',
  galaxyId: 1,
  planetId: 11,
  missionId: 1,
  title: 'Test mission',
  type: 'sequence-builder',
  instructions: ['Place les blocs dans le bon ordre.'],
  initialState: { sequence: [] },
  validationRules: [
    {
      id: 'sequence-rule',
      type: 'sequence',
      description: 'Valider la sequence',
      sequence: ['a', 'b', 'c'],
    },
  ],
  hints: [
    { level: 0, kind: 'none', message: 'Sans aide' },
    { level: 1, kind: 'text', message: 'Indice texte' },
    { level: 2, kind: 'visual', message: 'Indice visuel', visualTarget: 'timeline' },
    {
      level: 3,
      kind: 'solution',
      message: 'Solution',
      solutionPreview: { sequence: ['a', 'b', 'c'] },
    },
  ],
  maxScore: 100,
  starThresholds: [1, 50, 80],
  estimatedDurationSec: 120,
};

function successValidation(): ValidationResult {
  return {
    success: true,
    passedRules: ['sequence-rule'],
    failedRules: [],
    ruleResults: [{ passed: true, message: 'ok' }],
    feedback: 'ok',
    visualFeedback: {
      status: 'completed',
      animation: 'stars',
      sound: 'reward',
      confetti: true,
      vibration: false,
    },
  };
}

describe('MissionEngine core', () => {
  // T-5.1 MissionEngine.load() charge une definition valide
  it('T-5.1 load() charge une definition valide', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);

    const state = engine.getState();
    expect(state.loaded).toBe(true);
    expect(state.definitionId).toBe('test-sequence');
  });

  // T-5.2 MissionEngine.load() rejette une definition invalide
  it('T-5.2 load() rejette une definition invalide', () => {
    const engine = new MissionEngine();

    expect(() =>
      engine.load({
        ...sampleMissionDefinition,
        id: '',
      }),
    ).toThrow();
  });

  // T-5.3 MissionEngine.executeAction() met a jour l'etat correctement
  it('T-5.3 executeAction() met a jour l etat', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    engine.executeAction({ type: 'set-sequence', sequence: ['a', 'b', 'c'] });

    const state = engine.getState();
    expect(state.solution.sequence).toEqual(['a', 'b', 'c']);
    expect(state.actionHistory).toHaveLength(1);
  });

  // T-5.4 MissionEngine.validate() retourne succes pour une solution correcte
  it('T-5.4 validate() retourne succes pour solution correcte', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    engine.executeAction({ type: 'set-sequence', sequence: ['a', 'b', 'c'] });

    const result = engine.validate();
    expect(result.success).toBe(true);
    expect(result.failedRules).toHaveLength(0);
  });

  // T-5.5 MissionEngine.validate() retourne echec pour une solution incorrecte
  it('T-5.5 validate() retourne echec pour solution incorrecte', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    engine.executeAction({ type: 'set-sequence', sequence: ['a', 'c', 'b'] });

    const result = engine.validate();
    expect(result.success).toBe(false);
    expect(result.failedRules).toContain('sequence-rule');
    expect(result.feedback).toContain('regles');
  });

  // T-5.6 MissionEngine.getHint(0) ne donne aucun indice
  it('T-5.6 getHint(0) ne donne aucun indice', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const hint = engine.getHint(0);

    expect(hint.kind).toBe('none');
  });

  // T-5.7 MissionEngine.getHint(1) donne un indice textuel
  it('T-5.7 getHint(1) donne un indice textuel', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const hint = engine.getHint(1);

    expect(hint.kind).toBe('text');
  });

  // T-5.8 MissionEngine.getHint(2) donne un indice visuel
  it('T-5.8 getHint(2) donne un indice visuel', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const hint = engine.getHint(2);

    expect(hint.kind).toBe('visual');
    expect(hint.visualTarget).toBe('timeline');
  });

  // T-5.9 MissionEngine.getHint(3) donne la solution
  it('T-5.9 getHint(3) donne la solution', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const hint = engine.getHint(3);

    expect(hint.kind).toBe('solution');
    expect(hint.solutionPreview).toEqual({ sequence: ['a', 'b', 'c'] });
  });

  // T-5.10 MissionEngine.getScore() retourne 100 pour solution parfaite sans aide
  it('T-5.10 getScore() retourne 100 pour une solution parfaite sans aide', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    engine.executeAction({ type: 'set-sequence', sequence: ['a', 'b', 'c'] });
    engine.validate();

    const mutableEngine = engine as unknown as {
      state: {
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    const score = engine.getScore();
    expect(score.score).toBe(100);
  });

  // T-5.11 MissionEngine.getScore() retire 5 points par erreur
  it('T-5.11 getScore() retire 5 points par erreur', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: number[];
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 2;
    mutableEngine.state.hintsUsed = [];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    const score = engine.getScore();
    expect(score.score).toBe(90);
  });

  // T-5.12 MissionEngine.getScore() applique le malus d'aide correctement
  it('T-5.12 getScore() applique le malus d aide', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 0;
    mutableEngine.state.hintsUsed = [2];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    const score = engine.getScore();
    expect(score.score).toBe(75);
  });

  // T-5.13 MissionEngine.getScore() ajoute le bonus de rapidite
  it('T-5.13 getScore() ajoute le bonus de rapidite', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 0;
    mutableEngine.state.hintsUsed = [];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - (sampleMissionDefinition.estimatedDurationSec / 4) * 1000;
    mutableEngine.state.completedAt = now;

    const score = engine.getScore();
    expect(score.score).toBe(110);
  });

  // T-5.14 Score >= 80 donne 3 etoiles
  it('T-5.14 score >= 80 donne 3 etoiles', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 3; // 85
    mutableEngine.state.hintsUsed = [];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    expect(engine.getScore().stars).toBe(3);
  });

  // T-5.15 Score 50-79 donne 2 etoiles
  it('T-5.15 score 50-79 donne 2 etoiles', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 10; // 50
    mutableEngine.state.hintsUsed = [];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    expect(engine.getScore().stars).toBe(2);
  });

  // T-5.16 Score 1-49 donne 1 etoile
  it('T-5.16 score 1-49 donne 1 etoile', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 11; // 45
    mutableEngine.state.hintsUsed = [];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    expect(engine.getScore().stars).toBe(1);
  });

  // T-5.17 Score 0 donne 0 etoile
  it('T-5.17 score 0 donne 0 etoile', () => {
    const engine = new MissionEngine();
    engine.load(sampleMissionDefinition);
    const mutableEngine = engine as unknown as {
      state: {
        errors: number;
        hintsUsed: Array<0 | 1 | 2 | 3>;
        startedAt: number | null;
        completedAt: number | null;
        lastValidation: ValidationResult | null;
      };
    };
    mutableEngine.state.errors = 30;
    mutableEngine.state.hintsUsed = [3];
    mutableEngine.state.lastValidation = successValidation();
    const now = Date.now();
    mutableEngine.state.startedAt = now - sampleMissionDefinition.estimatedDurationSec * 1000;
    mutableEngine.state.completedAt = now;

    expect(engine.getScore().stars).toBe(0);
    expect(engine.getScore().score).toBe(0);
  });
});
