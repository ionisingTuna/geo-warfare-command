
import React, { useState } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Building, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, MapPin, Users, Power, Pickaxe, Sword } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import GameMinimap from './GameMinimap';
import { Position } from '@/types/game';

interface GameControlsProps {
  activeAction: string | null;
  selectedBuildingType: string | null;
  onBuildingSelect: (buildingType: string) => void;
  onActionSelect: (action: string) => void;
  onCancelAction: () => void;
}

const GameControls: React.FC<GameControlsProps> = ({ 
  activeAction, 
  selectedBuildingType, 
  onBuildingSelect,
  onActionSelect,
  onCancelAction
}) => {
  const { 
    gameState, 
    selectedUnits, 
    selectedBuildings, 
    currentFaction,
    deselectAll,
    moveUnit,
    attack,
    harvestResource
  } = useGame();

  const handleBuildingDragStart = (e: React.DragEvent, buildingType: string) => {
    e.dataTransfer.setData('building', buildingType);
    e.dataTransfer.effectAllowed = 'move';
  };

  if (!gameState) {
    return null;
  }

  const handleBuildButtonClick = (buildingType: string) => {
    onBuildingSelect(buildingType);
  };

  const handleActionButtonClick = (action: string) => {
    onActionSelect(action);
  };

  const getSelectedEntityInfo = () => {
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

  // Handle minimap click
  const handleMinimapClick = (position: Position) => {
    // If a unit is selected, center the view on the clicked area
    // or move the unit if we're in move mode
    if (activeAction === 'move' && selectedUnits.length > 0) {
      moveUnit(selectedUnits[0].id, position);
      onCancelAction(); // Fixed: using the prop function instead of setActiveAction
    } else {
      toast.info(`Map position: ${Math.floor(position.x)},${Math.floor(position.y)}`);
      // Here we could implement camera movement to center on that position
    }
  };

  // Find the current player
  const currentPlayer = gameState.players.find(player => player.faction === currentFaction);

  return (
    <div className="p-4 bg-game-dark-charcoal rounded-md flex flex-col h-full">
      {/* Player Info */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2 text-game-accent">
          {currentPlayer?.name || "Player"}
        </h2>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>Minerals:</div>
          <div>{currentPlayer?.resources.find(r => r.type === 'minerals')?.amount || 0}</div>
          <div>Energy:</div>
          <div>{currentPlayer?.resources.find(r => r.type === 'energy')?.amount || 0}</div>
          <div>Supply:</div>
          <div>{currentPlayer?.supply.used || 0}/{currentPlayer?.supply.total || 0}</div>
          <div>Power:</div>
          <div>{currentPlayer?.power.used || 0}/{currentPlayer?.power.produced || 0}</div>
        </div>
      </div>

      {/* Selected Entity Info */}
      {getSelectedEntityInfo()}

      {/* Active Action or Building Selection Indicator */}
      {(activeAction || selectedBuildingType) && (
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
      )}

      {/* Build Buttons - Only show if no units are selected and no active action */}
      {selectedUnits.length === 0 && !activeAction && !selectedBuildingType && (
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
      )}

      {/* Unit Actions - Only show if units are selected and no active action */}
      {selectedUnits.length > 0 && !activeAction && !selectedBuildingType && (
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
            {selectedUnits[0].type === 'worker' && (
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
      )}

      {/* Minimap */}
      <div className="mb-4">
        <h3 className="font-bold mb-2">MINIMAP</h3>
        <GameMinimap onAreaClick={handleMinimapClick} />
      </div>

      {/* Navigation Controls */}
      <div className="mt-auto">
        <div className="grid grid-cols-3 gap-2">
          <div></div>
          <Button variant="outline" className="p-2 bg-game-dark text-game-light hover:bg-game-accent">
            <ArrowUp size={16} />
          </Button>
          <div></div>
          <Button variant="outline" className="p-2 bg-game-dark text-game-light hover:bg-game-accent">
            <ArrowLeft size={16} />
          </Button>
          <Button variant="outline" className="p-2 bg-game-dark text-game-light hover:bg-game-accent" onClick={deselectAll}>
            <div className="w-4 h-4 border border-current"></div>
          </Button>
          <Button variant="outline" className="p-2 bg-game-dark text-game-light hover:bg-game-accent">
            <ArrowRight size={16} />
          </Button>
          <div></div>
          <Button variant="outline" className="p-2 bg-game-dark text-game-light hover:bg-game-accent">
            <ArrowDown size={16} />
          </Button>
          <div></div>
        </div>
      </div>
    </div>
  );
};

export default GameControls;
