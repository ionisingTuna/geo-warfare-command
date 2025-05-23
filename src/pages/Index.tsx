
import React, { useState, useEffect } from 'react';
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
  const [enemyDeploying, setEnemyDeploying] = useState(false);
  
  const minZoom = 0.5;
  const maxZoom = 2;
  
  const handleStartGame = (players: number) => {
    initGame(players);
    setIsGameStarted(true);
    toast.success("Game started!");
  };
  
  // Effect for enemy unit deployment
  useEffect(() => {
    if (!isGameStarted || !gameState) return;
    
    let deploymentTimer: number | null = null;
    
    // Function to periodically check for enemy barracks and deploy units
    const startEnemyDeployment = () => {
      deploymentTimer = window.setInterval(() => {
        const enemyFaction = 'beta'; // Enemy faction is always beta
        const enemyBarracks = gameState.buildings.filter(
          b => b.faction === enemyFaction && 
               b.type === 'barracks' && 
               b.constructionProgress === 100
        );
        
        if (enemyBarracks.length > 0) {
          // Choose a random barracks to deploy from
          const randomBarracks = enemyBarracks[Math.floor(Math.random() * enemyBarracks.length)];
          
          // Find player headquarters
          const playerHQ = gameState.buildings.find(
            b => b.faction !== enemyFaction && b.type === 'headquarters'
          );
          
          if (playerHQ) {
            // Visual indication that enemy is deploying
            setEnemyDeploying(true);
            
            // Deploy a unit and send it to attack player's base
            const unitTypes = ['soldier', 'tank'];
            const randomUnitType = unitTypes[Math.floor(Math.random() * unitTypes.length)];
            
            // Add slight delay for visual feedback before deploying
            setTimeout(() => {
              // Simulate attack on player's HQ
              const attackPosition = {
                x: playerHQ.position.x + Math.floor(playerHQ.size.width / 2),
                y: playerHQ.position.y + Math.floor(playerHQ.size.height / 2)
              };
              
              // Deploy enemy unit
              const deployPosition = {
                x: randomBarracks.position.x + randomBarracks.size.width,
                y: randomBarracks.position.y + randomBarracks.size.height
              };
              
              // Use the produceUnit method from GameContext
              window.dispatchEvent(new CustomEvent('enemy-deploy-unit', {
                detail: {
                  barrackId: randomBarracks.id,
                  unitType: randomUnitType,
                  targetPosition: attackPosition
                }
              }));
              
              toast.error(`Enemy ${randomUnitType} deployed from barracks!`);
              
              // Reset visual indication
              setTimeout(() => {
                setEnemyDeploying(false);
              }, 3000);
            }, 1000);
          }
        }
      }, 30000); // Deploy every 30 seconds
    };
    
    startEnemyDeployment();
    
    return () => {
      if (deploymentTimer) {
        clearInterval(deploymentTimer);
      }
    };
  }, [isGameStarted, gameState]);
  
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
              enemyDeploying={enemyDeploying}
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
