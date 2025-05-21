
import React, { useState } from 'react';
import { GameProvider, useGame } from '@/contexts/GameContext';
import GameGrid from '@/components/GameGrid';
import GameControls from '@/components/GameControls';
import WelcomeScreen from '@/components/WelcomeScreen';
import GameChat from '@/components/GameChat';
import ZoomControls from '@/components/ZoomControls';
import { toast } from 'sonner';

const GameContent = () => {
  const { gameState, initGame, selectUnit, moveUnit, attack, harvestResource, deselectAll, buildStructure } = useGame();
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [selectedBuildingType, setSelectedBuildingType] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  
  const minZoom = 0.5;
  const maxZoom = 2;
  
  const handleStartGame = (players: number) => {
    initGame(players);
    setIsGameStarted(true);
    toast.success("Game started!");
  };
  
  const handleCellClick = (position: { x: number; y: number }) => {
    if (!gameState) return;
    
    // First check if we're in building placement mode
    if (selectedBuildingType) {
      buildStructure(selectedBuildingType, position);
      setSelectedBuildingType(null);
      return;
    }
    
    // Check if there's a unit at this position (with some tolerance for free placement)
    const unitAtPosition = gameState.units.find(
      unit => {
        const dx = unit.position.x - position.x;
        const dy = unit.position.y - position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < 0.5; // Half a unit size tolerance
      }
    );
    
    // If there's a selected unit already
    const hasSelectedUnit = gameState.units.some(unit => unit.selected);
    const selectedUnit = gameState.units.find(unit => unit.selected);
    
    if (activeAction) {
      // Handle active actions
      if (activeAction === 'harvest' && selectedUnit) {
        harvestResource(selectedUnit.id, position);
        setActiveAction(null);
      } else if (activeAction === 'move' && selectedUnit) {
        moveUnit(selectedUnit.id, position);
        setActiveAction(null);
      } else if (activeAction === 'attack' && selectedUnit && unitAtPosition && 
                 unitAtPosition.faction !== selectedUnit.faction) {
        attack(selectedUnit.id, unitAtPosition.id);
        setActiveAction(null);
      }
    } else if (unitAtPosition) {
      // If there's a unit, select it
      selectUnit(unitAtPosition.id);
    } else if (hasSelectedUnit && selectedUnit) {
      // If a unit is selected and we click an empty cell, move the unit
      moveUnit(selectedUnit.id, position);
    } else {
      // Otherwise, deselect everything
      deselectAll();
    }
  };
  
  const handleZoomChange = (newZoom: number) => {
    setZoom(newZoom);
  };

  const handlePanChange = (newPosition: { x: number, y: number }) => {
    setPanPosition(newPosition);
  };

  const resetView = () => {
    setZoom(1);
    setPanPosition({ x: 0, y: 0 });
    toast.info("View reset");
  };
  
  const handleBuildingSelect = (buildingType: string) => {
    setSelectedBuildingType(buildingType);
    setActiveAction(null);
    toast.info(`Select location to build ${buildingType}`);
  };
  
  const handleActionSelect = (action: string) => {
    setActiveAction(action);
    setSelectedBuildingType(null);
  };
  
  const cancelAction = () => {
    setActiveAction(null);
    setSelectedBuildingType(null);
  };
  
  if (!isGameStarted) {
    return <WelcomeScreen onStartGame={handleStartGame} />;
  }
  
  return (
    <div className="w-full h-screen bg-game-dark overflow-hidden flex flex-col">
      <header className="p-4 bg-game-dark-charcoal border-b border-game-neutral flex justify-between items-center">
        <h1 className="text-xl font-bold text-game-accent">TACTICAL CONTROL</h1>
        <div className="flex gap-4 items-center">
          <ZoomControls 
            zoom={zoom} 
            minZoom={minZoom} 
            maxZoom={maxZoom} 
            onZoomChange={handleZoomChange} 
          />
          <button 
            onClick={resetView}
            className="px-3 py-1 bg-game-dark-charcoal text-game-light border border-game-neutral rounded hover:bg-game-dark"
          >
            Reset View
          </button>
          <span className="text-game-light">Game Time: 00:00</span>
          <button className="px-3 py-1 bg-game-accent text-white rounded hover:bg-game-accent-light">Menu</button>
        </div>
      </header>
      
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1">
          <GameGrid 
            onCellClick={handleCellClick} 
            zoom={zoom} 
            panPosition={panPosition}
            onPanChange={handlePanChange}
            onZoomChange={handleZoomChange}
            minZoom={minZoom}
            maxZoom={maxZoom}
          />
        </div>
        
        <div className="w-96 border-l border-game-neutral flex flex-col">
          <div className="flex-1 overflow-auto">
            <GameControls 
              activeAction={activeAction}
              selectedBuildingType={selectedBuildingType}
              onBuildingSelect={handleBuildingSelect}
              onActionSelect={handleActionSelect}
              onCancelAction={cancelAction}
            />
          </div>
          <div className="h-80 border-t border-game-neutral">
            <GameChat />
          </div>
        </div>
      </main>
    </div>
  );
};

const Index = () => {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
};

export default Index;
