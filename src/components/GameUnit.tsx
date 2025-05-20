
import React from 'react';
import { Unit } from '@/types/game';
import { Truck, Hammer, Sword, Plane } from 'lucide-react';

interface GameUnitProps {
  unit: Unit;
  isVisible: boolean;
}

const GameUnit: React.FC<GameUnitProps> = ({ unit, isVisible }) => {
  const { type, faction, selected, moving, attacking, health, maxHealth, position } = unit;

  // Base classes
  let unitClasses = 'absolute z-20 flex items-center justify-center';
  
  // Add faction-specific colors
  const factionColor = faction === 'alpha' ? 'text-game-accent' : 'text-red-500';
  const factionBgColor = faction === 'alpha' ? 'bg-game-accent bg-opacity-20' : 'bg-red-500 bg-opacity-20';
  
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
  
  // Calculate absolute positioning
  const sizeStyles = {
    width: `${100 / 30}%`,
    height: `${100 / 30}%`,
    left: `${position.x * (100 / 30)}%`,
    top: `${position.y * (100 / 30)}%`,
    transition: 'left 0.5s ease-out, top 0.5s ease-out',
  };
  
  const renderUnitIcon = () => {
    const iconSize = 24;
    const iconClasses = `${factionColor}`;
    
    switch (type) {
      case 'worker':
        return <Hammer size={iconSize} className={iconClasses} />;
      case 'soldier':
        return <Sword size={iconSize} className={iconClasses} />;
      case 'tank':
        return <Truck size={iconSize} className={iconClasses} />;
      case 'aircraft':
        return <Plane size={iconSize} className={iconClasses} />;
      default:
        return <Hammer size={iconSize} className={iconClasses} />;
    }
  };
  
  return (
    <div className={`${unitClasses} ${factionBgColor} rounded-full p-1`} style={sizeStyles}>
      {renderUnitIcon()}
      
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
