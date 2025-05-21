
import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Position } from '@/types/game';
import GameUnit from './GameUnit';
import GameBuilding from './GameBuilding';
import GameTerrain from './GameTerrain';
import ResourceHarvestEffect from './ResourceHarvestEffect';

interface GameGridProps {
  onCellClick: (position: Position) => void;
  zoom: number;
}

const GameGrid: React.FC<GameGridProps> = ({ onCellClick, zoom }) => {
  const { gameState, selectedUnits, attack, harvestEffects, removeHarvestEffect } = useGame();

  if (!gameState) {
    return null;
  }

  const { units, buildings } = gameState;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gameState) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * 30);
    const y = Math.floor((e.clientY - rect.top) / rect.height * 30);
    
    // Check if there's a unit at this position
    const unitAtPosition = units.find(
      unit => {
        const unitX = Math.floor(unit.position.x);
        const unitY = Math.floor(unit.position.y);
        return unitX === x && unitY === y;
      }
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
    onCellClick({ 
      x: (e.clientX - rect.left) / rect.width * 30,
      y: (e.clientY - rect.top) / rect.height * 30
    });
  };

  return (
    <div 
      className="w-full h-full bg-game-dark overflow-hidden relative"
      onClick={handleClick}
    >
      <div 
        className="absolute inset-0 origin-center transition-transform duration-300"
        style={{ transform: `scale(${zoom})` }}
      >
        {/* Visual terrain background */}
        <div className="w-full h-full grid grid-cols-30 grid-rows-30">
          {gameState.grid.map((row, y) => 
            row.map((cell, x) => (
              <GameTerrain 
                key={`${x}-${y}`} 
                cell={cell} 
                className={`${
                  !cell.visible && !cell.explored ? 'fog-of-war' : 
                  !cell.visible && cell.explored ? 'semi-fog' : ''
                }`}
              />
            ))
          )}
        </div>

        {/* Buildings with absolute positioning */}
        {buildings.map(building => {
          const cellVisible = gameState.grid[Math.floor(building.position.y)]?.[Math.floor(building.position.x)]?.visible;
          const cellExplored = gameState.grid[Math.floor(building.position.y)]?.[Math.floor(building.position.x)]?.explored;
          
          if (!cellVisible && !cellExplored) return null;
          
          return (
            <GameBuilding 
              key={building.id} 
              building={building} 
              isVisible={!!cellVisible}
            />
          );
        })}
          
        {/* Units with absolute positioning */}
        {units.map(unit => {
          const cellY = Math.floor(unit.position.y);
          const cellX = Math.floor(unit.position.x);
          const cellVisible = gameState.grid[cellY]?.[cellX]?.visible;
          const cellExplored = gameState.grid[cellY]?.[cellX]?.explored;
          
          if (!cellVisible && !cellExplored) return null;
          
          return (
            <GameUnit 
              key={unit.id} 
              unit={unit} 
              isVisible={!!cellVisible}
            />
          );
        })}

        {/* Resource harvest effects */}
        {harvestEffects.map(effect => (
          <ResourceHarvestEffect 
            key={effect.id}
            position={effect.workerPosition}
            targetPosition={effect.resourcePosition}
            resourceType={effect.resourceType}
            onComplete={() => removeHarvestEffect(effect.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default GameGrid;
