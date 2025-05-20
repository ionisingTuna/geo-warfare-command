
export type CellType = 'empty' | 'resource' | 'obstacle' | 'water';
export type UnitType = 'worker' | 'soldier' | 'tank' | 'aircraft';
export type BuildingType = 'headquarters' | 'barracks' | 'factory' | 'powerplant';
export type ResourceType = 'minerals' | 'energy';
export type FactionType = 'alpha' | 'beta';

export interface Position {
  x: number;
  y: number;
}

export interface GameCell {
  type: CellType;
  position: Position;
  visible: boolean;
  explored: boolean;
  resource?: {
    type: ResourceType;
    amount: number;
  };
}

export interface Unit {
  id: string;
  type: UnitType;
  position: Position;
  faction: FactionType;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  range: number;
  movementPoints: number;
  selected: boolean;
  moving: boolean;
  attacking: boolean;
}

export interface Building {
  id: string;
  type: BuildingType;
  position: Position;
  faction: FactionType;
  health: number;
  maxHealth: number;
  powerUsage: number;
  powerProduction: number;
  constructionProgress: number;
  selected: boolean;
  size: {
    width: number;
    height: number;
  };
}

export interface Resource {
  type: ResourceType;
  amount: number;
}

export interface Player {
  id: string;
  name: string;
  faction: FactionType;
  resources: Resource[];
  supply: {
    used: number;
    total: number;
  };
  power: {
    used: number;
    produced: number;
  };
}

export interface GameState {
  grid: GameCell[][];
  units: Unit[];
  buildings: Building[];
  players: Player[];
  currentPlayer: string;
  gameTime: number;
  status: 'waiting' | 'playing' | 'paused' | 'finished';
}
