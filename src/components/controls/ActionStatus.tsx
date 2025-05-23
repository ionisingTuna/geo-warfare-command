
import React from 'react';
import { Button } from '@/components/ui/button';

interface ActionStatusProps {
  activeAction: string | null;
  selectedBuildingType: string | null;
  onCancelAction: () => void;
}

const ActionStatus: React.FC<ActionStatusProps> = ({ 
  activeAction, 
  selectedBuildingType, 
  onCancelAction 
}) => {
  if (!activeAction && !selectedBuildingType) {
    return null;
  }
  
  return (
    <div className="mb-4 p-2 bg-game-accent text-white text-center rounded-md">
      <p className="text-sm font-bold">
        {selectedBuildingType ? `PLACE ${selectedBuildingType.toUpperCase()}` : `${activeAction?.toUpperCase()} MODE`}
      </p>
      <p className="text-xs">Click on target location</p>
      <Button 
        variant="outline" 
        className="mt-2 w-full bg-game-dark text-game-light hover:bg-game-dark-charcoal"
        onClick={onCancelAction}
      >
        Cancel
      </Button>
    </div>
  );
};

export default ActionStatus;
