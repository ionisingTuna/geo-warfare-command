
import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Position } from '@/types/game';

interface GameMinimapProps {
  onAreaClick: (position: Position) => void;
}

const GameMinimap: React.FC<GameMinimapProps> = ({ onAreaClick }) => {
  const { gameState } = useGame();

  if (!gameState) {
    return null;
  }

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * 30);
    const y = Math.floor((e.clientY - rect.top) / rect.height * 30);
    
    onAreaClick({ x, y });
  };

  return (
    <div 
      className="w-full h-32 bg-game-dark border border-game-neutral relative overflow-hidden"
      onClick={handleMinimapClick}
    >
      {/* Render resource spots */}
      {gameState.grid.map((row, y) => 
        row.map((cell, x) => {
          if (!cell.explored) return null;
          
          let dotColor = "";
          
          if (cell.type === 'resource') {
            dotColor = "bg-game-resource";
          } else if (cell.type === 'water') {
            dotColor = "bg-blue-900";
          } else if (cell.type === 'obstacle') {
            dotColor = "bg-game-charcoal";
          }
          
          if (!dotColor) return null;
          
          return (
            <div 
              key={`${x}-${y}`} 
              className={`absolute ${dotColor} w-1 h-1`}
              style={{ 
                left: `${(x / 30) * 100}%`, 
                top: `${(y / 30) * 100}%` 
              }}
            />
          );
        })
      )}
      
      {/* Render units as dots */}
      {gameState.units.map(unit => {
        const cellVisible = gameState.grid[Math.floor(unit.position.y)]?.[Math.floor(unit.position.x)]?.explored;
        if (!cellVisible) return null;
        
        return (
          <div 
            key={unit.id} 
            className={`absolute w-1.5 h-1.5 rounded-full ${unit.faction === 'alpha' ? 'bg-game-accent' : 'bg-red-500'}`}
            style={{ 
              left: `${(unit.position.x / 30) * 100}%`, 
              top: `${(unit.position.y / 30) * 100}%` 
            }}
          />
        );
      })}
      
      {/* Render buildings as squares */}
      {gameState.buildings.map(building => {
        const cellVisible = gameState.grid[Math.floor(building.position.y)]?.[Math.floor(building.position.x)]?.explored;
        if (!cellVisible) return null;
        
        return (
          <div 
            key={building.id} 
            className={`absolute ${building.faction === 'alpha' ? 'bg-game-accent' : 'bg-red-500'}`}
            style={{ 
              left: `${(building.position.x / 30) * 100}%`, 
              top: `${(building.position.y / 30) * 100}%`,
              width: `${(building.size.width / 30) * 100}%`,
              height: `${(building.size.height / 30) * 100}%`
            }}
          />
        );
      })}
      
      {/* Current view indicator */}
      <div className="absolute border-2 border-white opacity-50 pointer-events-none"
        style={{ 
          left: '30%', 
          top: '30%', 
          width: '40%', 
          height: '40%' 
        }}
      />
    </div>
  );
};

export default GameMinimap;
