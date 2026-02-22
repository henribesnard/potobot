import type {
  Action,
  EpisodeResult,
  GridPosition,
  QCellValues,
  QTableVisualization,
  RewardMap,
} from './types';

const ACTIONS: Action[] = ['up', 'down', 'left', 'right'];

export interface SimpleRLAgentOptions {
  learningRate?: number;
  discountFactor?: number;
  explorationRate?: number;
  minExplorationRate?: number;
  explorationDecay?: number;
  random?: () => number;
  maxStepsPerEpisode?: number;
  start?: GridPosition;
  goal?: GridPosition;
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function stateKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

function parseStateKey(key: string): GridPosition {
  const [xRaw, yRaw] = key.split(',');
  const x = Number(xRaw);
  const y = Number(yRaw);
  return {
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
  };
}

function samePosition(left: GridPosition, right: GridPosition): boolean {
  return left.x === right.x && left.y === right.y;
}

function move(position: GridPosition, action: Action, gridSize: number): GridPosition {
  if (action === 'up') {
    return { x: position.x, y: clamp(position.y - 1, 0, gridSize - 1) };
  }
  if (action === 'down') {
    return { x: position.x, y: clamp(position.y + 1, 0, gridSize - 1) };
  }
  if (action === 'left') {
    return { x: clamp(position.x - 1, 0, gridSize - 1), y: position.y };
  }
  return { x: clamp(position.x + 1, 0, gridSize - 1), y: position.y };
}

function zeroValues(): QCellValues {
  return {
    up: 0,
    down: 0,
    left: 0,
    right: 0,
  };
}

function cloneValues(values: QCellValues): QCellValues {
  return {
    up: values.up,
    down: values.down,
    left: values.left,
    right: values.right,
  };
}

function bestAction(values: QCellValues): Action {
  return ACTIONS.reduce<Action>((best, action) => {
    if (values[action] > values[best]) {
      return action;
    }
    return best;
  }, 'up');
}

function maxQ(values: QCellValues): number {
  return Math.max(values.up, values.down, values.left, values.right);
}

function inBounds(position: GridPosition, gridSize: number): GridPosition {
  return {
    x: clamp(position.x, 0, gridSize - 1),
    y: clamp(position.y, 0, gridSize - 1),
  };
}

function pickGoal(gridSize: number, rewards: RewardMap): GridPosition {
  let selected = { x: gridSize - 1, y: gridSize - 1 };
  let bestReward = Number.NEGATIVE_INFINITY;

  for (const [key, reward] of Object.entries(rewards)) {
    if (reward > bestReward) {
      selected = inBounds(parseStateKey(key), gridSize);
      bestReward = reward;
    }
  }

  return selected;
}

export class SimpleRLAgent {
  private readonly gridSize: number;
  private readonly learningRate: number;
  private readonly discountFactor: number;
  private readonly initialExplorationRate: number;
  private readonly minExplorationRate: number;
  private readonly explorationDecay: number;
  private readonly random: () => number;
  private readonly maxStepsPerEpisode: number;
  private readonly start: GridPosition;
  private readonly goal: GridPosition;
  private rewardMap: RewardMap;
  private qTable = new Map<string, QCellValues>();
  private totalReward = 0;
  private completedEpisodes = 0;
  private successfulEpisodes = 0;
  private explorationRate: number;

  constructor(gridSize: number, rewards: RewardMap, options?: SimpleRLAgentOptions) {
    if (!Number.isInteger(gridSize) || gridSize < 2) {
      throw new Error('gridSize doit etre >= 2.');
    }

    this.gridSize = gridSize;
    this.learningRate = clamp(options?.learningRate ?? 0.4, 0.01, 1);
    this.discountFactor = clamp(options?.discountFactor ?? 0.9, 0, 0.999);
    this.initialExplorationRate = clamp(options?.explorationRate ?? 1, 0, 1);
    this.minExplorationRate = clamp(options?.minExplorationRate ?? 0.05, 0, 1);
    this.explorationDecay = clamp(options?.explorationDecay ?? 0.97, 0.5, 0.9999);
    this.random = options?.random ?? Math.random;
    this.maxStepsPerEpisode =
      options?.maxStepsPerEpisode ?? Math.max(20, this.gridSize * this.gridSize * 2);
    this.start = inBounds(
      options?.start ?? {
        x: Math.floor((this.gridSize - 1) / 2),
        y: Math.floor((this.gridSize - 1) / 2),
      },
      this.gridSize,
    );
    this.rewardMap = { ...rewards };
    this.goal = inBounds(options?.goal ?? pickGoal(this.gridSize, this.rewardMap), this.gridSize);
    this.explorationRate = this.initialExplorationRate;

    this.initializeQTable();
  }

  getAction(state: GridPosition): Action {
    const safeState = inBounds(state, this.gridSize);
    const values = this.ensureState(safeState);
    const shouldExplore = this.random() < this.explorationRate;
    if (shouldExplore) {
      return ACTIONS[Math.floor(this.random() * ACTIONS.length)] ?? 'up';
    }
    return bestAction(values);
  }

  giveReward(state: GridPosition, action: Action, value: number): void {
    const safeState = inBounds(state, this.gridSize);
    const rewardValue = Number.isFinite(value) ? value : 0;
    this.rewardMap[stateKey(safeState)] = rewardValue;
    const values = this.ensureState(safeState);
    values[action] = values[action] + this.learningRate * (rewardValue - values[action]);
  }

  trainEpisode(): EpisodeResult {
    let state = { ...this.start };
    const path: GridPosition[] = [{ ...state }];
    let episodeReward = 0;
    let reachedGoal = false;

    for (let stepIndex = 0; stepIndex < this.maxStepsPerEpisode; stepIndex += 1) {
      const action = this.getAction(state);
      const nextState = move(state, action, this.gridSize);
      const reward = this.rewardMap[stateKey(nextState)] ?? 0;
      const currentValues = this.ensureState(state);
      const nextValues = this.ensureState(nextState);
      const previousQ = currentValues[action];
      const updatedQ =
        previousQ +
        this.learningRate * (reward + this.discountFactor * maxQ(nextValues) - previousQ);
      currentValues[action] = updatedQ;

      episodeReward += reward;
      state = nextState;
      path.push({ ...state });

      if (samePosition(state, this.goal)) {
        reachedGoal = true;
        break;
      }
    }

    this.totalReward += episodeReward;
    this.completedEpisodes += 1;
    if (reachedGoal) {
      this.successfulEpisodes += 1;
    }
    this.explorationRate = Math.max(
      this.minExplorationRate,
      this.explorationRate * this.explorationDecay,
    );

    return {
      path,
      totalReward: episodeReward,
      reachedGoal,
      steps: path.length - 1,
    };
  }

  trainMultiple(episodes: number, onProgress?: (episode: number) => void): void {
    const count = Math.max(0, Math.floor(episodes));
    for (let episode = 1; episode <= count; episode += 1) {
      this.trainEpisode();
      if (onProgress) {
        onProgress(episode);
      }
    }
  }

  getQTable(): QTableVisualization {
    const cells: QTableVisualization['cells'] = [];
    for (let y = 0; y < this.gridSize; y += 1) {
      for (let x = 0; x < this.gridSize; x += 1) {
        const position = { x, y };
        const values = cloneValues(this.ensureState(position));
        cells.push({
          position,
          values,
          bestAction: bestAction(values),
        });
      }
    }
    return { cells };
  }

  getTotalReward(): number {
    return this.totalReward;
  }

  getExplorationRate(): number {
    return this.explorationRate;
  }

  getSuccessRate(): number {
    if (this.completedEpisodes === 0) {
      return 0;
    }
    return this.successfulEpisodes / this.completedEpisodes;
  }

  reset(): void {
    this.rewardMap = { ...this.rewardMap };
    this.totalReward = 0;
    this.completedEpisodes = 0;
    this.successfulEpisodes = 0;
    this.explorationRate = this.initialExplorationRate;
    this.qTable = new Map<string, QCellValues>();
    this.initializeQTable();
  }

  private initializeQTable(): void {
    for (let y = 0; y < this.gridSize; y += 1) {
      for (let x = 0; x < this.gridSize; x += 1) {
        this.qTable.set(stateKey({ x, y }), zeroValues());
      }
    }
  }

  private ensureState(state: GridPosition): QCellValues {
    const key = stateKey(inBounds(state, this.gridSize));
    const values = this.qTable.get(key);
    if (values) {
      return values;
    }
    const created = zeroValues();
    this.qTable.set(key, created);
    return created;
  }
}
