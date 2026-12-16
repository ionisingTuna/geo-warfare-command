import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { GameState, Position, Unit, Building, FactionType, GameCell, BuildingType, UnitType } from '@/types/game';
import { generateInitialGameState } from '@/utils/gameUtils';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

interface HarvestEffect {
  id: string;
  workerPosition: Position;
  resourcePosition: Position;
  resourceType: string;
}

interface GameContextType {
  gameState: GameState | null;
  selectedUnits: Unit[];
  selectedBuildings: Building[];
  harvestEffects: HarvestEffect[];
  initGame: (players: number) => void;
  selectUnit: (unitId: string) => void;
  deselectAll: () => void;
  moveUnit: (unitId: string, position: Position) => void;
  attack: (unitId: string, targetId: string) => void;
  buildStructure: (type: string, position: Position) => void;
  produceUnit: (buildingId: string, unitType: string, targetPosition?: Position) => void;
  harvestResource: (unitId: string, position: Position) => void;
  currentFaction: FactionType | null;
  removeHarvestEffect: (id: string) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedUnits, setSelectedUnits] = useState<Unit[]>([]);
  const [selectedBuildings, setSelectedBuildings] = useState<Building[]>([]);
  const [currentFaction, setCurrentFaction] = useState<FactionType | null>(null);
  const [harvestEffects, setHarvestEffects] = useState<HarvestEffect[]>([]);

  const removeHarvestEffect = (id: string) => {
    setHarvestEffects(effects => effects.filter(effect => effect.id !== id));
  };

  const initGame = (players: number) => {
    const initialState = generateInitialGameState(players);
    setGameState(initialState);
    setCurrentFaction('alpha'); // First player is alpha faction
  };

  const selectUnit = (unitId: string) => {
    if (!gameState) return;

    const updatedUnits = gameState.units.map(unit => {
      if (unit.id === unitId) {
        return { ...unit, selected: true };
      }
      return { ...unit, selected: false };
    });

    // Deselect buildings
    const updatedBuildings = gameState.buildings.map(building => ({
      ...building, 
      selected: false
    }));

    setGameState(prev => prev ? {
      ...prev,
      units: updatedUnits,
      buildings: updatedBuildings
    } : null);

    const selectedUnit = updatedUnits.find(unit => unit.id === unitId);
    setSelectedUnits(selectedUnit ? [selectedUnit] : []);
    setSelectedBuildings([]);
  };

  const deselectAll = () => {
    if (!gameState) return;

    const updatedUnits = gameState.units.map(unit => ({
      ...unit,
      selected: false
    }));

    const updatedBuildings = gameState.buildings.map(building => ({
      ...building,
      selected: false
    }));

    setGameState(prev => prev ? {
      ...prev,
      units: updatedUnits,
      buildings: updatedBuildings
    } : null);

    setSelectedUnits([]);
    setSelectedBuildings([]);
  };

  const moveUnit = (unitId: string, position: Position) => {
    if (!gameState) return;
    
    // Find the target cell to check for resources or enemies
    const targetCell = gameState.grid[position.y]?.[position.x];
    if (!targetCell) return;

    // Check if the cell is water or obstacle
    if (targetCell.type === 'water' || targetCell.type === 'obstacle') {
      toast.error("Cannot move to this location!");
      return;
    }

    // Check if there's a resource at the target position for worker units
    const unit = gameState.units.find(u => u.id === unitId);
    if (unit?.type === 'worker' && targetCell.type === 'resource') {
      harvestResource(unitId, position);
      return;
    }

    // In a real game, you'd calculate pathfinding, check for obstacles, etc.
    // For now, just directly update position
    const updatedUnits = gameState.units.map(unit => {
      if (unit.id === unitId) {
        return { ...unit, position, moving: true };
      }
      return unit;
    });

    // Update visibility based on unit's new position
    const updatedGrid = updateVisibility(gameState.grid, position, 3);

    setGameState(prev => prev ? {
      ...prev,
      units: updatedUnits,
      grid: updatedGrid
    } : null);

    // After move animation would complete, set moving back to false
    setTimeout(() => {
      setGameState(prev => {
        if (!prev) return null;
        return {
          ...prev,
          units: prev.units.map(unit => 
            unit.id === unitId ? { ...unit, moving: false } : unit
          )
        };
      });
    }, 500);
  };

  const attack = (unitId: string, targetId: string) => {
    if (!gameState) return;
    
    const attacker = gameState.units.find(unit => unit.id === unitId);
    const target = gameState.units.find(unit => unit.id === targetId);
    
    if (!attacker || !target) return;
    
    // Check if target is in range
    const distance = Math.sqrt(
      Math.pow(target.position.x - attacker.position.x, 2) + 
      Math.pow(target.position.y - attacker.position.y, 2)
    );
    
    if (distance > attacker.range) {
      toast.error("Target out of range!");
      return;
    }
    
    // Calculate damage based on attack and defense values
    const damage = Math.max(1, attacker.attack - target.defense);
    const newHealth = Math.max(0, target.health - damage);
    
    // Set attacking animation state
    const updatedUnits = gameState.units.map(unit => {
      if (unit.id === attacker.id) {
        return { ...unit, attacking: true };
      }
      if (unit.id === target.id) {
        return { ...unit, health: newHealth };
      }
      return unit;
    });
    
    setGameState(prev => prev ? {
      ...prev,
      units: updatedUnits
    } : null);
    
    toast.info(`${attacker.type} attacks ${target.type} for ${damage} damage!`);
    
    // Reset attacking state after animation
    setTimeout(() => {
      setGameState(prev => {
        if (!prev) return null;
        
        // Remove dead units
        const finalUnits = prev.units
          .map(unit => unit.id === attacker.id ? { ...unit, attacking: false } : unit)
          .filter(unit => unit.health > 0);
        
        if (!finalUnits.find(unit => unit.id === target.id)) {
          toast.success(`Enemy ${target.type} destroyed!`);
        }
        
        return {
          ...prev,
          units: finalUnits
        };
      });
    }, 500);
  };

  const buildStructure = (type: string, position: Position) => {
    if (!gameState || !currentFaction) return;
    
    // Find the current player
    const player = gameState.players.find(p => p.faction === currentFaction);
    if (!player) {
      toast.error("Player not found!");
      return;
    }
    
    // Convert to grid coordinates
    const gridX = Math.floor(position.x);
    const gridY = Math.floor(position.y);
    
    // Check if the location is valid
    // 1. Check if the cell is empty
    const isCellEmpty = (x: number, y: number): boolean => {
      if (x < 0 || y < 0 || x >= gameState.grid[0].length || y >= gameState.grid.length) return false;
      
      const cell = gameState.grid[y][x];
      return cell.type !== 'water' && cell.type !== 'obstacle' && cell.type !== 'resource';
    };
    
    // 2. Get building size
    let buildingSize = { width: 2, height: 2 }; // Default size
    if (type === 'Headquarters') {
      buildingSize = { width: 3, height: 3 };
    } else if (type === 'Barracks' || type === 'Factory' || type === 'PowerPlant') {
      buildingSize = { width: 2, height: 2 };
    } else if (type === 'Tower') {
      buildingSize = { width: 1, height: 2 };
    }
    
    // 3. Check if all cells needed are empty
    let allCellsEmpty = true;
    for (let y = gridY; y < gridY + buildingSize.height; y++) {
      for (let x = gridX; x < gridX + buildingSize.width; x++) {
        if (!isCellEmpty(x, y)) {
          allCellsEmpty = false;
          break;
        }
      }
      if (!allCellsEmpty) break;
    }
    
    if (!allCellsEmpty) {
      toast.error("Cannot build here - location is not empty!");
      return;
    }
    
    // 4. Check resource cost
    const buildingCost = getBuildingCost(type);
    const mineralResource = player.resources.find(r => r.type === 'minerals');
    if (!mineralResource || mineralResource.amount < buildingCost.minerals) {
      toast.error("Not enough minerals!");
      return;
    }
    
    // 5. Create the building
    const buildingType = mapBuildingType(type);
    const newBuilding: Building = {
      id: uuidv4(),
      type: buildingType,
      position: { x: gridX, y: gridY },
      faction: currentFaction,
      health: getBuildingHealth(buildingType),
      maxHealth: getBuildingHealth(buildingType),
      powerUsage: buildingCost.power,
      powerProduction: type === 'PowerPlant' ? 100 : 0,
      constructionProgress: 0, // Starts at 0%
      selected: false,
      size: buildingSize
    };
    
    // Deduct resources
    const updatedResources = player.resources.map(r => {
      if (r.type === 'minerals') {
        return { ...r, amount: r.amount - buildingCost.minerals };
      }
      return r;
    });
    
    // Update player power usage
    const updatedPlayers = gameState.players.map(p => {
      if (p.id === player.id) {
        const power = { ...p.power };
        if (type === 'PowerPlant') {
          power.produced += 100;
        } else {
          power.used += buildingCost.power;
        }
        return { ...p, resources: updatedResources, power };
      }
      return p;
    });
    
    // Add the building to the game state
    setGameState(prev => {
      if (!prev) return null;
      
      // Update visibility for newly placed building
      const updatedGrid = updateVisibility(prev.grid, {
        x: gridX + buildingSize.width / 2,
        y: gridY + buildingSize.height / 2
      }, 4);
      
      return {
        ...prev,
        buildings: [...prev.buildings, newBuilding],
        players: updatedPlayers,
        grid: updatedGrid
      };
    });
    
    // Simulate construction progress over time
    const constructionInterval = setInterval(() => {
      setGameState(prev => {
        if (!prev) {
          clearInterval(constructionInterval);
          return null;
        }
        
        const updatedBuildings = prev.buildings.map(b => {
          if (b.id === newBuilding.id) {
            const newProgress = Math.min(100, b.constructionProgress + 10);
            return { ...b, constructionProgress: newProgress };
          }
          return b;
        });
        
        // Check if construction is complete
        if (updatedBuildings.find(b => b.id === newBuilding.id)?.constructionProgress === 100) {
          clearInterval(constructionInterval);
          toast.success(`${type} construction complete!`);
        }
        
        return {
          ...prev,
          buildings: updatedBuildings
        };
      });
    }, 1000); // Update every second
    
    toast.success(`Started construction of ${type}`);
  };

  const getBuildingCost = (type: string) => {
    switch (type) {
      case 'Barracks':
        return { minerals: 150, power: 5 };
      case 'Factory':
        return { minerals: 250, power: 10 };
      case 'PowerPlant':
        return { minerals: 200, power: 0 };
      case 'Tower':
        return { minerals: 100, power: 5 };
      case 'Headquarters':
        return { minerals: 500, power: 20 };
      default:
        return { minerals: 100, power: 5 };
    }
  };

  const getBuildingHealth = (type: BuildingType) => {
    switch (type) {
      case 'headquarters':
        return 1000;
      case 'barracks':
        return 500;
      case 'factory':
        return 750;
      case 'powerplant':
        return 300;
      default:
        return 300;
    }
  };

  const mapBuildingType = (type: string): BuildingType => {
    switch (type) {
      case 'Barracks': return 'barracks';
      case 'Factory': return 'factory';
      case 'PowerPlant': return 'powerplant';
      case 'Tower': return 'powerplant'; // Reusing powerplant for tower for now
      default: return 'barracks';
    }
  };

  // Enhanced produceUnit function to create units and deploy them
  const produceUnit = (buildingId: string, unitType: string, targetPosition?: Position) => {
    if (!gameState) return;
    
    // Find the building that will produce the unit
    const building = gameState.buildings.find(b => b.id === buildingId);
    if (!building) {
      console.error('Building not found:', buildingId);
      return;
    }
    
    // Determine faction based on building
    const faction = building.faction;
    
    // Calculate the spawn position (next to the building)
    const spawnPosition = {
      x: building.position.x + building.size.width / 2,
      y: building.position.y + building.size.height + 0.5, // Place unit below building
    };
    
    // Create new unit based on type
    const newUnit: Unit = {
      id: uuidv4(),
      type: unitType as UnitType,
      position: spawnPosition,
      faction: faction,
      health: getUnitHealth(unitType as UnitType),
      maxHealth: getUnitHealth(unitType as UnitType),
      attack: getUnitAttack(unitType as UnitType),
      defense: getUnitDefense(unitType as UnitType),
      range: getUnitRange(unitType as UnitType),
      movementPoints: getUnitMovement(unitType as UnitType),
      selected: false,
      moving: false,
      attacking: false,
    };
    
    // Add the unit to the game state
    setGameState(prev => {
      if (!prev) return null;
      
      // Update visibility based on the new unit
      const updatedGrid = updateVisibility(prev.grid, newUnit.position, 3);
      
      return {
        ...prev,
        units: [...prev.units, newUnit],
        grid: updatedGrid,
      };
    });
    
    toast.info(`${faction === 'alpha' ? 'Your' : 'Enemy'} ${unitType} has been produced!`);
    
    // If target position is provided, move the unit there after a short delay
    if (targetPosition) {
      setTimeout(() => {
        moveUnit(newUnit.id, targetPosition);
      }, 1500);
    }
  };
  
  // Helper functions to get unit properties
  const getUnitHealth = (unitType: UnitType): number => {
    switch (unitType) {
      case 'worker': return 50;
      case 'soldier': return 100;
      case 'tank': return 200;
      case 'aircraft': return 80;
      default: return 100;
    }
  };
  
  const getUnitAttack = (unitType: UnitType): number => {
    switch (unitType) {
      case 'worker': return 5;
      case 'soldier': return 15;
      case 'tank': return 30;
      case 'aircraft': return 20;
      default: return 10;
    }
  };
  
  const getUnitDefense = (unitType: UnitType): number => {
    switch (unitType) {
      case 'worker': return 0;
      case 'soldier': return 5;
      case 'tank': return 15;
      case 'aircraft': return 2;
      default: return 5;
    }
  };
  
  const getUnitRange = (unitType: UnitType): number => {
    switch (unitType) {
      case 'worker': return 1;
      case 'soldier': return 1;
      case 'tank': return 3;
      case 'aircraft': return 4;
      default: return 1;
    }
  };
  
  const getUnitMovement = (unitType: UnitType): number => {
    switch (unitType) {
      case 'worker': return 2;
      case 'soldier': return 2;
      case 'tank': return 3;
      case 'aircraft': return 4;
      default: return 2;
    }
  };

  const harvestResource = (unitId: string, position: Position) => {
    if (!gameState) return;
    
    const unit = gameState.units.find(u => u.id === unitId);
    if (!unit || unit.type !== 'worker') {
      toast.error("Only workers can harvest resources!");
      return;
    }
    
    const cell = gameState.grid[Math.floor(position.y)]?.[Math.floor(position.x)];
    if (!cell || cell.type !== 'resource' || !cell.resource) {
      toast.error("No resources to harvest at this location!");
      return;
    }
    
    // Start harvesting animation
    const updatedUnits = gameState.units.map(u => {
      if (u.id === unitId) {
        return { ...u, position, moving: true };
      }
      return u;
    });
    
    setGameState(prev => prev ? {
      ...prev,
      units: updatedUnits
    } : null);
    
    // Create a harvest effect
    const newEffectId = `harvest-${Date.now()}-${Math.random()}`;
    const newEffect = {
      id: newEffectId,
      workerPosition: { ...position },
      resourcePosition: { ...position },
      resourceType: cell.resource.type
    };
    
    // After a delay, start showing resource collection animation
    setTimeout(() => {
      // Add the harvest effect
      setHarvestEffects(prev => [...prev, newEffect]);
      
      // After harvesting animation, update resources
      setTimeout(() => {
        setGameState(prev => {
          if (!prev) return null;
          
          // Find current player
          const player = prev.players.find(p => p.faction === currentFaction);
          if (!player) return prev;
          
          // Update cell resource amount
          const updatedGrid = [...prev.grid];
          const cellY = Math.floor(position.y);
          const cellX = Math.floor(position.x);
          const cell = updatedGrid[cellY][cellX];
          
          if (cell.resource) {
            const harvestAmount = 50;
            const remainingAmount = Math.max(0, cell.resource.amount - harvestAmount);
            
            // Update player resources
            const updatedPlayers = prev.players.map(p => {
              if (p.id === player.id) {
                const updatedResources = p.resources.map(resource => {
                  if (resource.type === cell.resource?.type) {
                    return { ...resource, amount: resource.amount + harvestAmount };
                  }
                  return resource;
                });
                return { ...p, resources: updatedResources };
              }
              return p;
            });
            
            // Update cell resources
            updatedGrid[cellY][cellX] = {
              ...cell,
              resource: {
                ...cell.resource,
                amount: remainingAmount
              },
              // If depleted, change type to empty
              type: remainingAmount <= 0 ? 'empty' : 'resource'
            };
            
            toast.success(`Harvested ${harvestAmount} ${cell.resource.type}!`);
            
            // Update unit state
            const finalUnits = prev.units.map(u => 
              u.id === unitId ? { ...u, moving: false } : u
            );
            
            return {
              ...prev,
              grid: updatedGrid,
              units: finalUnits,
              players: updatedPlayers
            };
          }
          
          return prev;
        });
      }, 1000);
    }, 300);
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

  // Listen for enemy unit deployment events
  useEffect(() => {
    const handleEnemyDeploy = (event: CustomEvent) => {
      const { barrackId, unitType, targetPosition } = event.detail;
      produceUnit(barrackId, unitType, targetPosition);
    };

    window.addEventListener('enemy-deploy-unit', handleEnemyDeploy as EventListener);
    
    return () => {
      window.removeEventListener('enemy-deploy-unit', handleEnemyDeploy as EventListener);
    };
  }, [gameState]);

  return (
    <GameContext.Provider value={{
      gameState,
      selectedUnits,
      selectedBuildings,
      harvestEffects,
      initGame,
      selectUnit,
      deselectAll,
      moveUnit,
      attack,
      buildStructure,
      produceUnit,
      harvestResource,
      removeHarvestEffect,
      currentFaction
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
