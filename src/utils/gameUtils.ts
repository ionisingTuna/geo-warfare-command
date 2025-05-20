
import { GameState, GameCell, Unit, Building, Player, Position, CellType } from '@/types/game';
import { v4 as uuidv4 } from 'uuid';

export const generateInitialGameState = (playerCount: number): GameState => {
  const gridSize = 30;
  const grid = generateGrid(gridSize);
  const players = generatePlayers(playerCount);
  const units = generateInitialUnits(players);
  const buildings = generateInitialBuildings(players);

  // Update grid visibility based on initial units and buildings
  const updatedGrid = updateVisibilityForAll(grid, [...units, ...buildings.map(b => ({
    ...b, 
    position: { 
      x: b.position.x + Math.floor(b.size.width / 2), 
      y: b.position.y + Math.floor(b.size.height / 2)
    },
    range: 4
  }))]);

  return {
    grid: updatedGrid,
    units,
    buildings,
    players,
    currentPlayer: players[0].id,
    gameTime: 0,
    status: 'waiting'
  };
};

const generateGrid = (size: number): GameCell[][] => {
  const grid: GameCell[][] = [];

  for (let y = 0; y < size; y++) {
    const row: GameCell[] = [];
    for (let x = 0; x < size; x++) {
      // Create some resource patches and obstacles
      let cellType: CellType = 'empty';
      let resource;

      // Place resources in specific patterns
      if (
        // Resource clusters
        (Math.pow(x - 5, 2) + Math.pow(y - 5, 2) < 4) ||
        (Math.pow(x - 25, 2) + Math.pow(y - 25, 2) < 4) ||
        (Math.pow(x - 5, 2) + Math.pow(y - 25, 2) < 4) ||
        (Math.pow(x - 25, 2) + Math.pow(y - 5, 2) < 4) ||
        // Central resource line
        (Math.abs(x - 15) < 2 && Math.abs(y - 15) < 5)
      ) {
        cellType = 'resource';
        resource = {
          type: 'minerals',
          amount: 100 + Math.floor(Math.random() * 900)
        };
      }
      // Place some water
      else if (
        (x < 3 && y > 22) || 
        (x > 22 && y < 3) ||
        (Math.pow(x - 20, 2) + Math.pow(y - 15, 2) < 9)
      ) {
        cellType = 'water';
      }
      // Place some obstacles
      else if (Math.random() < 0.05) {
        cellType = 'obstacle';
      }

      row.push({
        type: cellType,
        position: { x, y },
        visible: false,
        explored: false,
        resource
      });
    }
    grid.push(row);
  }
  
  return grid;
};

const generatePlayers = (count: number): Player[] => {
  const factions: ['alpha', 'beta'] = ['alpha', 'beta'];
  const players: Player[] = [];

  for (let i = 0; i < count; i++) {
    players.push({
      id: uuidv4(),
      name: `Player ${i + 1}`,
      faction: factions[i % factions.length],
      resources: [
        { type: 'minerals', amount: 500 },
        { type: 'energy', amount: 200 }
      ],
      supply: {
        used: 3,
        total: 10
      },
      power: {
        used: 2,
        produced: 10
      }
    });
  }

  return players;
};

const generateInitialUnits = (players: Player[]): Unit[] => {
  const units: Unit[] = [];

  // Place units for each player
  players.forEach((player, index) => {
    const baseX = index === 0 ? 2 : 27;
    const baseY = index === 0 ? 2 : 27;

    // Add worker
    units.push({
      id: uuidv4(),
      type: 'worker',
      position: { x: baseX + 1, y: baseY },
      faction: player.faction,
      health: 50,
      maxHealth: 50,
      attack: 5,
      defense: 0,
      range: 1,
      movementPoints: 2,
      selected: false,
      moving: false,
      attacking: false
    });

    // Add soldier
    units.push({
      id: uuidv4(),
      type: 'soldier',
      position: { x: baseX, y: baseY + 1 },
      faction: player.faction,
      health: 100,
      maxHealth: 100,
      attack: 10,
      defense: 5,
      range: 1,
      movementPoints: 2,
      selected: false,
      moving: false,
      attacking: false
    });

    // Add tank
    units.push({
      id: uuidv4(),
      type: 'tank',
      position: { x: baseX + 1, y: baseY + 1 },
      faction: player.faction,
      health: 200,
      maxHealth: 200,
      attack: 25,
      defense: 15,
      range: 3,
      movementPoints: 3,
      selected: false,
      moving: false,
      attacking: false
    });
  });

  return units;
};

const generateInitialBuildings = (players: Player[]): Building[] => {
  const buildings: Building[] = [];

  // Place headquarters for each player
  players.forEach((player, index) => {
    const baseX = index === 0 ? 3 : 25;
    const baseY = index === 0 ? 3 : 25;

    buildings.push({
      id: uuidv4(),
      type: 'headquarters',
      position: { x: baseX, y: baseY },
      faction: player.faction,
      health: 1000,
      maxHealth: 1000,
      powerUsage: 10,
      powerProduction: 20,
      constructionProgress: 100, // Fully built
      selected: false,
      size: {
        width: 3,
        height: 3
      }
    });

    buildings.push({
      id: uuidv4(),
      type: 'powerplant',
      position: { x: baseX - 2, y: baseY - 2 },
      faction: player.faction,
      health: 300,
      maxHealth: 300,
      powerUsage: 0,
      powerProduction: 100,
      constructionProgress: 100, // Fully built
      selected: false,
      size: {
        width: 2,
        height: 2
      }
    });
  });

  return buildings;
};

const updateVisibilityForAll = (grid: GameCell[][], entities: (Unit | Building & { range: number })[]) => {
  let updatedGrid = [...grid];

  entities.forEach(entity => {
    updatedGrid = updateVisibility(updatedGrid, entity.position, entity.range);
  });

  return updatedGrid;
};

const updateVisibility = (grid: GameCell[][], position: Position, sightRange: number) => {
  return grid.map((row, y) => 
    row.map((cell, x) => {
      const distance = Math.sqrt(
        Math.pow(position.x - x, 2) + Math.pow(position.y - y, 2)
      );
      
      if (distance <= sightRange) {
        return { ...cell, visible: true, explored: true };
      } else if (distance <= sightRange * 1.5 && cell.explored) {
        return { ...cell, visible: false, explored: true };
      }
      return cell;
    })
  );
};

export const getUnitShape = (type: string, faction: string): string => {
  if (faction === 'alpha') {
    switch (type) {
      case 'worker': return 'triangle';
      case 'soldier': return 'square';
      case 'tank': return 'hexagon';
      case 'aircraft': return 'diamond';
      default: return 'circle';
    }
  } else {
    switch (type) {
      case 'worker': return 'circle';
      case 'soldier': return 'diamond';
      case 'tank': return 'octagon';
      case 'aircraft': return 'triangle';
      default: return 'square';
    }
  }
};
