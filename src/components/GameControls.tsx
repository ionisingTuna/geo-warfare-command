
import React from 'react';
import { useGame } from '@/contexts/GameContext';
import PlayerInfoPanel from './controls/PlayerInfoPanel';
import EntityInfoPanel from './controls/EntityInfoPanel';
import ActionStatus from './controls/ActionStatus';
import BuildingControls from './controls/BuildingControls';
import UnitControls from './controls/UnitControls';
import MinimapSection from './controls/MinimapSection';
import NavigationControls from './controls/NavigationControls';

interface GameControlsProps {
  activeAction: string | null;
  selectedBuildingType: string | null;
  onBuildingSelect: (buildingType: string) => void;
  onActionSelect: (action: string) => void;
  onCancelAction: () => void;
  // Accepted from the existing caller; no control behavior depends on it.
  enemyDeploying?: boolean;
}

const GameControls: React.FC<GameControlsProps> = ({ 
  activeAction, 
  selectedBuildingType, 
  onBuildingSelect,
  onActionSelect,
  onCancelAction
}) => {
  const { gameState, selectedUnits } = useGame();

  if (!gameState) {
    return null;
  }

  // Determine which controls to show based on selection and active action
  const showBuildingControls = selectedUnits.length === 0 && !activeAction && !selectedBuildingType;
  const showUnitControls = selectedUnits.length > 0 && !activeAction && !selectedBuildingType;

  return (
    <div className="p-4 bg-game-dark-charcoal rounded-md flex flex-col h-full">
      {/* Player Info */}
      <PlayerInfoPanel />

      {/* Selected Entity Info */}
      <EntityInfoPanel />

      {/* Active Action or Building Selection Indicator */}
      <ActionStatus 
        activeAction={activeAction} 
        selectedBuildingType={selectedBuildingType} 
        onCancelAction={onCancelAction} 
      />

      {/* Build Buttons - Only show if no units are selected and no active action */}
      {showBuildingControls && (
        <BuildingControls onBuildingSelect={onBuildingSelect} />
      )}

      {/* Unit Actions - Only show if units are selected and no active action */}
      {showUnitControls && (
        <UnitControls onActionSelect={onActionSelect} />
      )}

      {/* Minimap */}
      <MinimapSection activeAction={activeAction} onCancelAction={onCancelAction} />

      {/* Navigation Controls */}
      <NavigationControls />
    </div>
  );
};

export default GameControls;
