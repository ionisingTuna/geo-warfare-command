
import React from 'react';
import { GameCell } from '@/types/game';

interface GameTerrainProps {
  cell: GameCell;
  className?: string; // Added className as an optional prop
}

const GameTerrain: React.FC<GameTerrainProps> = ({ cell, className = '' }) => {
  const { type, resource, visible, explored } = cell;

  if (!visible && !explored) {
    return null; // Completely fogged
  }

  // Base terrain classes
  let terrainClasses = 'absolute inset-0';
  
  // Add specific terrain type styling
  switch (type) {
    case 'empty':
      terrainClasses += ' bg-game-dark-charcoal';
      break;
    case 'resource':
      terrainClasses += ' bg-game-resource animate-pulse-subtle';
      break;
    case 'obstacle':
      terrainClasses += ' bg-game-charcoal';
      break;
    case 'water':
      terrainClasses += ' bg-blue-900 opacity-70';
      break;
    default:
      terrainClasses += ' bg-game-dark-charcoal';
  }

  // If explored but not visible, make it darker
  if (!visible && explored) {
    terrainClasses += ' opacity-50';
  }

  // Add any custom classes passed as props
  if (className) {
    terrainClasses += ` ${className}`;
  }

  return (
    <div className={terrainClasses}>
      {type === 'resource' && resource && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2/3 h-2/3 bg-game-accent-light rounded-full opacity-70 animate-pulse"></div>
        </div>
      )}
      {type === 'obstacle' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full bg-game-charcoal border border-game-neutral"></div>
        </div>
      )}
    </div>
  );
};

export default GameTerrain;
