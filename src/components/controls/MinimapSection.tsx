
import React from 'react';
import { useGame } from '@/contexts/GameContext';
import GameMinimap from '../GameMinimap';
import { Position } from '@/types/game';
import { toast } from 'sonner';

interface MinimapSectionProps {
  activeAction: string | null;
  onCancelAction: () => void;
}

const MinimapSection: React.FC<MinimapSectionProps> = ({ 
  activeAction,
  onCancelAction
}) => {
  const { selectedUnits, moveUnit } = useGame();

  // Handle minimap click
  const handleMinimapClick = (position: Position) => {
    // If a unit is selected, center the view on the clicked area
    // or move the unit if we're in move mode
    if (activeAction === 'move' && selectedUnits.length > 0) {
      moveUnit(selectedUnits[0].id, position);
      onCancelAction();
    } else {
      toast.info(`Map position: ${Math.floor(position.x)},${Math.floor(position.y)}`);
      // Here we could implement camera movement to center on that position
    }
  };

  return (
    <div className="mb-4">
      <h3 className="font-bold mb-2">MINIMAP</h3>
      <GameMinimap onAreaClick={handleMinimapClick} />
    </div>
  );
};

export default MinimapSection;
