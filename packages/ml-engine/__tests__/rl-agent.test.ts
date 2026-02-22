import { SimpleRLAgent } from '../src';
import type { Action, GridPosition } from '../src';

function seededRandom(seed: number): () => number {
  let current = seed;
  return () => {
    current = (current * 1664525 + 1013904223) % 4294967296;
    return current / 4294967296;
  };
}

function getCell(agent: SimpleRLAgent, position: GridPosition) {
  const cell = agent
    .getQTable()
    .cells.find((entry) => entry.position.x === position.x && entry.position.y === position.y);
  if (!cell) {
    throw new Error(`Cellule introuvable ${position.x},${position.y}`);
  }
  return cell;
}

describe('SimpleRLAgent', () => {
  // T-7.1 SimpleRLAgent initialise une Q-Table vide pour une grille NxN
  it('T-7.1 initialise une Q-Table NxN', () => {
    const agent = new SimpleRLAgent(5, {});
    const qTable = agent.getQTable();
    expect(qTable.cells).toHaveLength(25);
    expect(qTable.cells.every((cell) => cell.values.up === 0)).toBe(true);
  });

  // T-7.2 SimpleRLAgent.getAction() retourne une action valide
  it('T-7.2 getAction() retourne une action valide', () => {
    const agent = new SimpleRLAgent(5, {});
    const action = agent.getAction({ x: 2, y: 2 });
    expect(['up', 'down', 'left', 'right']).toContain(action);
  });

  // T-7.3 SimpleRLAgent.giveReward() met a jour la Q-Table correctement
  it('T-7.3 giveReward() met a jour la Q-Table', () => {
    const agent = new SimpleRLAgent(5, {});
    agent.giveReward({ x: 1, y: 1 }, 'up', 6);
    const cell = getCell(agent, { x: 1, y: 1 });
    expect(cell.values.up).toBeGreaterThan(0);
  });

  // T-7.4 SimpleRLAgent.trainEpisode() complete un episode
  it('T-7.4 trainEpisode() complete un episode', () => {
    const agent = new SimpleRLAgent(5, { '4,4': 10 }, { random: seededRandom(2) });
    const result = agent.trainEpisode();
    expect(result.steps).toBeGreaterThan(0);
    expect(result.path.length).toBe(result.steps + 1);
  });

  // T-7.5 SimpleRLAgent.trainMultiple() execute N episodes avec callback
  it('T-7.5 trainMultiple() execute N episodes', () => {
    const agent = new SimpleRLAgent(5, { '4,4': 10 }, { random: seededRandom(3) });
    const callbacks: number[] = [];
    agent.trainMultiple(12, (episode) => callbacks.push(episode));
    expect(callbacks).toHaveLength(12);
    expect(callbacks[11]).toBe(12);
  });

  // T-7.6 SimpleRLAgent.getQTable() retourne une visualisation valide
  it('T-7.6 getQTable() retourne une visualisation valide', () => {
    const agent = new SimpleRLAgent(4, { '3,3': 8 });
    const table = agent.getQTable();
    expect(table.cells).toHaveLength(16);
    expect(
      table.cells.every((cell) => ['up', 'down', 'left', 'right'].includes(cell.bestAction)),
    ).toBe(true);
  });

  // T-7.7 SimpleRLAgent.getTotalReward() retourne la somme des recompenses
  it('T-7.7 getTotalReward() retourne la recompense cumulee', () => {
    const agent = new SimpleRLAgent(4, { '3,3': 8 }, { random: seededRandom(4) });
    agent.trainMultiple(20);
    expect(agent.getTotalReward()).toBeGreaterThanOrEqual(0);
  });

  // T-7.8 SimpleRLAgent.getSuccessRate() retourne un taux entre 0 et 1
  it('T-7.8 getSuccessRate() est entre 0 et 1', () => {
    const agent = new SimpleRLAgent(4, { '3,3': 8 }, { random: seededRandom(5) });
    agent.trainMultiple(30);
    expect(agent.getSuccessRate()).toBeGreaterThanOrEqual(0);
    expect(agent.getSuccessRate()).toBeLessThanOrEqual(1);
  });

  // T-7.9 Apres 100 episodes, l'agent converge vers une politique stable
  it('T-7.9 converge vers une politique stable', () => {
    const agent = new SimpleRLAgent(5, { '4,4': 10 }, { random: seededRandom(6) });
    agent.trainMultiple(100);
    const firstAction = getCell(agent, { x: 2, y: 2 }).bestAction;
    agent.trainMultiple(30);
    const secondAction = getCell(agent, { x: 2, y: 2 }).bestAction;
    expect(secondAction).toBe(firstAction);
  });

  // T-7.10 L'agent evite les cases avec des penalites negatives
  it('T-7.10 evite les cases avec penalites negatives', () => {
    const agent = new SimpleRLAgent(
      3,
      {
        '1,0': -10,
        '0,2': 8,
      },
      {
        start: { x: 0, y: 0 },
        goal: { x: 0, y: 2 },
        random: seededRandom(7),
      },
    );
    agent.trainMultiple(250);
    const startCell = getCell(agent, { x: 0, y: 0 });
    expect(startCell.bestAction).toBe('down');
  });

  // T-7.11 L'agent prefere les cases avec les recompenses les plus elevees
  it('T-7.11 prefere les recompenses elevees', () => {
    const agent = new SimpleRLAgent(
      3,
      {
        '0,1': 2,
        '2,1': 10,
      },
      {
        start: { x: 1, y: 1 },
        goal: { x: 2, y: 1 },
        random: seededRandom(8),
      },
    );
    agent.trainMultiple(200);
    const startCell = getCell(agent, { x: 1, y: 1 });
    expect(startCell.bestAction).toBe('right');
  });

  // T-7.12 Avec un discount factor eleve, l'agent planifie a long terme
  it('T-7.12 discount factor eleve favorise long terme', () => {
    const highDiscount = new SimpleRLAgent(
      3,
      {},
      {
        start: { x: 0, y: 0 },
        goal: { x: 2, y: 2 },
        discountFactor: 0.95,
        explorationRate: 0,
        minExplorationRate: 0,
        maxStepsPerEpisode: 1,
      },
    );
    highDiscount.giveReward({ x: 1, y: 0 }, 'right', 10);
    highDiscount.giveReward({ x: 0, y: 0 }, 'right', 1);
    highDiscount.trainEpisode();
    const highValue = getCell(highDiscount, { x: 0, y: 0 }).values.right;

    expect(highValue).toBeGreaterThan(1);
  });

  // T-7.13 Avec un discount factor faible, l'agent est myope
  it('T-7.13 discount factor faible reste myope', () => {
    const highDiscount = new SimpleRLAgent(
      3,
      {},
      {
        start: { x: 0, y: 0 },
        goal: { x: 2, y: 2 },
        discountFactor: 0.95,
        explorationRate: 0,
        minExplorationRate: 0,
        maxStepsPerEpisode: 1,
      },
    );
    highDiscount.giveReward({ x: 1, y: 0 }, 'right', 10);
    highDiscount.giveReward({ x: 0, y: 0 }, 'right', 1);
    highDiscount.trainEpisode();
    const highValue = getCell(highDiscount, { x: 0, y: 0 }).values.right;

    const lowDiscount = new SimpleRLAgent(
      3,
      {},
      {
        start: { x: 0, y: 0 },
        goal: { x: 2, y: 2 },
        discountFactor: 0.05,
        explorationRate: 0,
        minExplorationRate: 0,
        maxStepsPerEpisode: 1,
      },
    );
    lowDiscount.giveReward({ x: 1, y: 0 }, 'right', 10);
    lowDiscount.giveReward({ x: 0, y: 0 }, 'right', 1);
    lowDiscount.trainEpisode();
    const lowValue = getCell(lowDiscount, { x: 0, y: 0 }).values.right;

    expect(lowValue).toBeLessThan(highValue);
  });

  // T-7.14 L'epsilon-greedy reduit l'exploration au fil du temps
  it("T-7.14 l'exploration diminue au fil des episodes", () => {
    const agent = new SimpleRLAgent(
      4,
      { '3,3': 6 },
      {
        explorationRate: 1,
        minExplorationRate: 0.1,
        explorationDecay: 0.9,
        random: seededRandom(9),
      },
    );
    const before = agent.getExplorationRate();
    agent.trainMultiple(15);
    const after = agent.getExplorationRate();

    expect(after).toBeLessThan(before);
  });

  // T-7.15 Un reset remet la Q-Table a zero
  it('T-7.15 reset remet la Q-Table a zero', () => {
    const agent = new SimpleRLAgent(4, { '3,3': 6 }, { random: seededRandom(10) });
    agent.trainMultiple(20);
    expect(agent.getTotalReward()).toBeGreaterThanOrEqual(0);

    agent.reset();
    const resetCell = getCell(agent, { x: 0, y: 0 });
    const values = Object.values(resetCell.values);
    expect(values.every((value) => value === 0)).toBe(true);
    expect(agent.getTotalReward()).toBe(0);
    expect(agent.getSuccessRate()).toBe(0);
  });

  // T-7.59 Le moteur RL est performant (< 1s pour 100 episodes sur grille 8x8)
  it('T-7.59 execute 100 episodes en moins de 1 seconde sur 8x8', () => {
    const rewards: Record<string, number> = {
      '7,7': 20,
      '3,3': -5,
      '5,2': -4,
    };
    const agent = new SimpleRLAgent(8, rewards, { random: seededRandom(11) });

    const startedAt = Date.now();
    agent.trainMultiple(100);
    const elapsedMs = Date.now() - startedAt;

    expect(elapsedMs).toBeLessThan(1000);
  });
});
