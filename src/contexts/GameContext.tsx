
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { GameState, Position, Unit, Building, FactionType, GameCell } from '@/types/game';
import { generateInitialGameState } from '@/utils/gameUtils';

interface GameContextType {
  gameState: GameState | null;
  selectedUnits: Unit[];
  selectedBuildings: Building[];
  initGame: (players: number) => void;
  selectUnit: (unitId: string) => void;
  deselectAll: () => void;
  moveUnit: (unitId: string, position: Position) => void;
  attack: (unitId: string, targetId: string) => void;
  buildStructure: (type: string, position: Position) => void;
  produceUnit: (buildingId: string, unitType: string) => void;
  harvestResource: (unitId: string, position: Position) => void;
  currentFaction: FactionType | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedUnits, setSelectedUnits] = useState<Unit[]>([]);
  const [selectedBuildings, setSelectedBuildings] = useState<Building[]>([]);
  const [currentFaction, setCurrentFaction] = useState<FactionType | null>(null);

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
    // Implement attack logic
    console.log(`Unit ${unitId} attacks ${targetId}`);
  };

  const buildStructure = (type: string, position: Position) => {
    // Implement building construction logic
    console.log(`Building ${type} at (${position.x}, ${position.y})`);
  };

  const produceUnit = (buildingId: string, unitType: string) => {
    // Implement unit production logic
    console.log(`Building ${buildingId} produces ${unitType}`);
  };

  const harvestResource = (unitId: string, position: Position) => {
    // Implement resource gathering logic
    console.log(`Unit ${unitId} harvests resources at (${position.x}, ${position.y})`);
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
      initGame,
      selectUnit,
      deselectAll,
      moveUnit,
      attack,
      buildStructure,
      produceUnit,
      harvestResource,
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
