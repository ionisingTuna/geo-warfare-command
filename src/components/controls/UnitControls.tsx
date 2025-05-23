
import React from 'react';
import { MapPin, Sword, Pickaxe, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/contexts/GameContext';

interface UnitControlsProps {
  onActionSelect: (action: string) => void;
}

const UnitControls: React.FC<UnitControlsProps> = ({ onActionSelect }) => {
  const { selectedUnits } = useGame();

  const handleActionButtonClick = (action: string) => {
    onActionSelect(action);
  };
  
  return (
    <div className="mb-4">
      <h3 className="font-bold mb-2">ACTIONS</h3>
      <div className="grid grid-cols-2 gap-2">
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent"
          onClick={() => handleActionButtonClick('move')}
        >
          <MapPin size={16} />
          <span>Move</span>
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent"
          onClick={() => handleActionButtonClick('attack')}
        >
          <Sword size={16} />
          <span>Attack</span>
        </Button>
        {selectedUnits.length > 0 && selectedUnits[0].type === 'worker' && (
          <Button 
            variant="outline" 
            className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent"
            onClick={() => handleActionButtonClick('harvest')}
          >
            <Pickaxe size={16} />
            <span>Harvest</span>
          </Button>
        )}
        <Button 
          variant="outline" 
          className="flex items-center justify-center gap-2 bg-game-dark text-game-light hover:bg-game-accent"
          onClick={() => handleActionButtonClick('hold')}
        >
          <Users size={16} />
          <span>Hold</span>
        </Button>
      </div>
    </div>
  );
};

export default UnitControls;
