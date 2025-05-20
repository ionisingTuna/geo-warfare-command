
import React from 'react';
import { Building } from '@/types/game';

interface GameBuildingProps {
  building: Building;
  isVisible: boolean;
}

const GameBuilding: React.FC<GameBuildingProps> = ({ building, isVisible }) => {
  const { type, faction, selected, health, maxHealth, constructionProgress, position, size } = building;
  
  // Only render the building when this cell is the top-left origin of the building
  if (position.x !== building.position.x || position.y !== building.position.y) {
    return null;
  }
  
  // Base classes
  let buildingClasses = 'absolute z-10';
  buildingClasses += ` w-[${size.width * 100}%] h-[${size.height * 100}%]`;
  
  // Add faction-specific colors
  const factionColor = faction === 'alpha' ? 'border-game-accent bg-game-accent bg-opacity-30' : 'border-red-500 bg-red-500 bg-opacity-30';
  buildingClasses += ` ${factionColor}`;
  
  // Add selection indicator
  if (selected) {
    buildingClasses += ' ring-2 ring-white';
  }
  
  // If under construction, show progress
  const isUnderConstruction = constructionProgress < 100;
  
  // If not visible, show dimmed version
  if (!isVisible) {
    buildingClasses += ' opacity-60';
  }
  
  // Building-specific styling
  switch (type) {
    case 'headquarters':
      buildingClasses += ' border-4';
      break;
    case 'barracks':
      buildingClasses += ' border-2';
      break;
    case 'factory':
      buildingClasses += ' border-2';
      break;
    case 'powerplant':
      buildingClasses += ' border-2';
      break;
    default:
      buildingClasses += ' border';
  }

  // The size styles need to be applied directly since they're dynamic
  const sizeStyles = {
    width: `${size.width * 100}%`,
    height: `${size.height * 100}%`,
    left: '0',
    top: '0',
    transform: 'translate(-0%, -0%)',
    gridColumn: `span ${size.width}`,
    gridRow: `span ${size.height}`
  };
  
  return (
    <div className={buildingClasses} style={sizeStyles}>
      {/* Building Icon based on type */}
      <div className="absolute inset-0 flex items-center justify-center">
        {type === 'headquarters' && (
          <div className="w-3/4 h-3/4 border-4 border-current"></div>
        )}
        {type === 'barracks' && (
          <div className="w-2/3 h-2/3 border-2 border-current transform rotate-45"></div>
        )}
        {type === 'factory' && (
          <div className="w-2/3 h-2/3 flex items-center justify-center">
            <div className="w-full h-1/2 border-t-2 border-b-2 border-current"></div>
          </div>
        )}
        {type === 'powerplant' && (
          <div className="w-2/3 h-2/3 flex items-center justify-center">
            <div className="w-1/2 h-full border-l-2 border-r-2 border-current"></div>
          </div>
        )}
      </div>
      
      {/* Construction Progress */}
      {isUnderConstruction && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="w-3/4 h-1 bg-gray-800">
            <div 
              className="h-full bg-white"
              style={{ width: `${constructionProgress}%` }}
            ></div>
          </div>
        </div>
      )}
      
      {/* Health bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
        <div 
          className={`h-full ${health > maxHealth * 0.5 ? 'bg-green-600' : 'bg-red-600'}`}
          style={{ width: `${(health / maxHealth) * 100}%` }}
        ></div>
      </div>
    </div>
  );
};

export default GameBuilding;
