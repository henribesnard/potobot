export interface CodeBlockItem {
  id: string;
  label: string;
  value: string;
}

export type GridDirection = 'up' | 'down' | 'left' | 'right';

export interface GridPoint {
  x: number;
  y: number;
}

export interface LoopBuilderValue {
  mode: 'repeat' | 'while';
  pattern: string[];
  repeat: number;
  condition: string;
  action: string;
  stopCondition: string;
  useLoop: boolean;
}
