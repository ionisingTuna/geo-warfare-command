
import React from 'react';
import { Unit } from '@/types/game';
import { getUnitShape } from '@/utils/gameUtils';

interface GameUnitProps {
  unit: Unit;
  isVisible: boolean;
}

const GameUnit: React.FC<GameUnitProps> = ({ unit, isVisible }) => {
  const { type, faction, selected, moving, attacking, health, maxHealth, position } = unit;

  // Base classes
  let unitClasses = 'absolute z-20 flex items-center justify-center';
  
  // Add faction-specific colors
  const factionColor = faction === 'alpha' ? 'bg-game-accent' : 'bg-red-500';
  
  // Add selection indicator
  if (selected) {
    unitClasses += ' ring-2 ring-white';
  }
  
  // Add movement animation
  if (moving) {
    unitClasses += ' animate-pulse';
  }
  
  // Add attack animation
  if (attacking) {
    unitClasses += ' animate-ping';
  }

  // If not visible, show dimmed version
  if (!isVisible) {
    unitClasses += ' opacity-60';
  }
  
  // Get the shape based on unit type and faction
  const shape = getUnitShape(type, faction);
  
  // Calculate absolute positioning
  const sizeStyles = {
    width: `${100 / 30}%`,
    height: `${100 / 30}%`,
    left: `${position.x * (100 / 30)}%`,
    top: `${position.y * (100 / 30)}%`,
  };
  
  const renderShape = () => {
    switch (shape) {
      case 'triangle':
        return (
          <div className={`w-2/3 h-2/3 ${factionColor} transform rotate-0`} 
               style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}>
          </div>
        );
      case 'square':
        return <div className={`w-2/3 h-2/3 ${factionColor}`}></div>;
      case 'diamond':
        return (
          <div className={`w-2/3 h-2/3 ${factionColor} transform rotate-45`}>
          </div>
        );
      case 'hexagon':
        return (
          <div className={`w-5/6 h-5/6 ${factionColor}`} 
               style={{ clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' }}>
          </div>
        );
      case 'octagon':
        return (
          <div className={`w-5/6 h-5/6 ${factionColor}`} 
               style={{ clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' }}>
          </div>
        );
      default:
        return <div className={`w-2/3 h-2/3 ${factionColor} rounded-full`}></div>;
    }
  };
  
  return (
    <div className={unitClasses} style={sizeStyles}>
      {renderShape()}
      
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

export default GameUnit;
