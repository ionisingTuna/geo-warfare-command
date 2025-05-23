
import React from 'react';
import { useGame } from '@/contexts/GameContext';

const EntityInfoPanel: React.FC = () => {
  const { selectedUnits, selectedBuildings } = useGame();
  
  if (selectedUnits.length > 0) {
    const unit = selectedUnits[0];
    return (
      <div className="mb-4 bg-game-dark-charcoal p-3 rounded-md">
        <h3 className="font-bold text-game-accent mb-2">{unit.type.toUpperCase()}</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>Health:</div>
          <div>{unit.health}/{unit.maxHealth}</div>
          <div>Attack:</div>
          <div>{unit.attack}</div>
          <div>Defense:</div>
          <div>{unit.defense}</div>
          <div>Range:</div>
          <div>{unit.range}</div>
        </div>
      </div>
    );
  } else if (selectedBuildings.length > 0) {
    const building = selectedBuildings[0];
    return (
      <div className="mb-4 bg-game-dark-charcoal p-3 rounded-md">
        <h3 className="font-bold text-game-accent mb-2">{building.type.toUpperCase()}</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>Health:</div>
          <div>{building.health}/{building.maxHealth}</div>
          <div>Power Usage:</div>
          <div>{building.powerUsage}</div>
          <div>Power Production:</div>
          <div>{building.powerProduction}</div>
        </div>
      </div>
    );
  }
  
  return null;
};

export default EntityInfoPanel;
