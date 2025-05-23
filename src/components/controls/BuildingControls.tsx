
import React from 'react';
import { Building, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BuildingControlsProps {
  onBuildingSelect: (buildingType: string) => void;
}

const BuildingControls: React.FC<BuildingControlsProps> = ({ onBuildingSelect }) => {
  const handleBuildingDragStart = (e: React.DragEvent, buildingType: string) => {
    e.dataTransfer.setData('building', buildingType);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleBuildButtonClick = (buildingType: string) => {
    onBuildingSelect(buildingType);
  };

  return (
    <div className="mb-4">
      <h3 className="font-bold mb-2">BUILD</h3>
      <div className="grid grid-cols-2 gap-2">
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent cursor-grab"
          onClick={() => handleBuildButtonClick('Barracks')}
          draggable
          onDragStart={(e) => handleBuildingDragStart(e, 'Barracks')}
        >
          <Building size={16} />
          <span>Barracks</span>
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent cursor-grab"
          onClick={() => handleBuildButtonClick('Factory')}
          draggable
          onDragStart={(e) => handleBuildingDragStart(e, 'Factory')}
        >
          <Building size={16} />
          <span>Factory</span>
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent cursor-grab"
          onClick={() => handleBuildButtonClick('Tower')}
          draggable
          onDragStart={(e) => handleBuildingDragStart(e, 'Tower')}
        >
          <Power size={16} />
          <span>Tower</span>
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent cursor-grab"
          onClick={() => handleBuildButtonClick('PowerPlant')}
          draggable
          onDragStart={(e) => handleBuildingDragStart(e, 'PowerPlant')}
        >
          <Power size={16} />
          <span>Power</span>
        </Button>
      </div>
    </div>
  );
};

export default BuildingControls;
