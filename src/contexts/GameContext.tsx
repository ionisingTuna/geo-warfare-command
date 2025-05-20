import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { GameState, Position, Unit, Building, FactionType, GameCell } from '@/types/game';
import { generateInitialGameState } from '@/utils/gameUtils';
import { toast } from 'sonner';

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
  produceUnit: (buildingId: string, unitType: string) => void;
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
    // Implement building construction logic
    console.log(`Building ${type} at (${position.x}, ${position.y})`);
    toast.info(`Started construction of ${type}`);
  };

  const produceUnit = (buildingId: string, unitType: string) => {
    // Implement unit production logic
    console.log(`Building ${buildingId} produces ${unitType}`);
    toast.info(`Started production of ${unitType}`);
  };

  const removeHarvestEffect = (id: string) => {
    setHarvestEffects(prev => prev.filter(effect => effect.id !== id));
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
