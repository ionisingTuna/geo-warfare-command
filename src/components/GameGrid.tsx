
import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Position, GameCell, Unit, Building } from '@/types/game';
import GameUnit from './GameUnit';
import GameBuilding from './GameBuilding';
import GameTerrain from './GameTerrain';

interface GameGridProps {
  onCellClick: (position: Position) => void;
}

const GameGrid: React.FC<GameGridProps> = ({ onCellClick }) => {
  const { gameState, selectedUnits, attack } = useGame();

  if (!gameState) {
    return null;
  }

  const { grid, units, buildings } = gameState;

  const handleCellClick = (position: Position) => {
    if (!gameState) return;
    
    // Check if there's a unit at this position
    const unitAtPosition = units.find(
      unit => unit.position.x === position.x && unit.position.y === position.y
    );
    
    // Check if a unit is selected
    const hasSelectedUnit = selectedUnits.length > 0;
    
    // If there's a unit at the clicked position and a unit is already selected
    if (unitAtPosition && hasSelectedUnit) {
      // If units are from different factions, initiate attack
      if (unitAtPosition.faction !== selectedUnits[0].faction) {
        attack(selectedUnits[0].id, unitAtPosition.id);
        return;
      }
    }
    
    // Forward the click to the parent handler for default behavior
    onCellClick(position);
  };

  return (
    <div className="w-full h-full bg-game-dark overflow-hidden">
      <div className="game-grid w-full h-full">
        {grid.map((row, y) => 
          row.map((cell, x) => (
            <div 
              key={`${x}-${y}`} 
              className={`game-cell relative ${
                !cell.visible && !cell.explored ? 'fog-of-war' : 
                !cell.visible && cell.explored ? 'semi-fog' : ''
              }`}
              onClick={() => handleCellClick({ x, y })}
            >
              <GameTerrain cell={cell} />
              
              {/* Render buildings that occupy this cell */}
              {buildings
                .filter(building => 
                  x >= building.position.x && 
                  x < building.position.x + building.size.width &&
                  y >= building.position.y && 
                  y < building.position.y + building.size.height &&
                  (cell.visible || cell.explored)
                )
                .map(building => (
                  <GameBuilding 
                    key={building.id} 
                    building={building} 
                    isVisible={cell.visible} 
                  />
                ))
              }
              
              {/* Render units on this cell */}
              {units
                .filter(unit => 
                  unit.position.x === x && 
                  unit.position.y === y &&
                  (cell.visible || cell.explored)
                )
                .map(unit => (
                  <GameUnit 
                    key={unit.id} 
                    unit={unit} 
                    isVisible={cell.visible} 
                  />
                ))
              }
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GameGrid;
