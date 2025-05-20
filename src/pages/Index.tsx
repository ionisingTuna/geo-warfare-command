import React, { useState } from 'react';
import { GameProvider, useGame } from '@/contexts/GameContext';
import GameGrid from '@/components/GameGrid';
import GameControls from '@/components/GameControls';
import WelcomeScreen from '@/components/WelcomeScreen';
import GameChat from '@/components/GameChat';
import { toast } from 'sonner';

const GameContent = () => {
  const { gameState, initGame, selectUnit, moveUnit, deselectAll } = useGame();
  const [isGameStarted, setIsGameStarted] = useState(false);
  
  const handleStartGame = (players: number) => {
    initGame(players);
    setIsGameStarted(true);
    toast.success("Game started!");
  };
  
  const handleCellClick = (position: { x: number; y: number }) => {
    if (!gameState) return;
    
    // Check if there's a unit at this position
    const unitAtPosition = gameState.units.find(
      unit => unit.position.x === position.x && unit.position.y === position.y
    );
    
    if (unitAtPosition) {
      // If there's a unit, select it
      selectUnit(unitAtPosition.id);
    } else if (gameState.units.some(unit => unit.selected)) {
      // If a unit is selected, move it to the clicked position
      const selectedUnit = gameState.units.find(unit => unit.selected);
      if (selectedUnit) {
        moveUnit(selectedUnit.id, position);
      }
    } else {
      // Otherwise, deselect everything
      deselectAll();
    }
  };
  
  if (!isGameStarted) {
    return <WelcomeScreen onStartGame={handleStartGame} />;
  }
  
  return (
    <div className="w-full h-screen bg-game-dark overflow-hidden flex flex-col">
      <header className="p-4 bg-game-dark-charcoal border-b border-game-neutral flex justify-between items-center">
        <h1 className="text-xl font-bold text-game-accent">TACTICAL CONTROL</h1>
        <div className="flex gap-4">
          <span className="text-game-light">Game Time: 00:00</span>
          <button className="px-3 py-1 bg-game-accent text-white rounded hover:bg-game-accent-light">Menu</button>
        </div>
      </header>
      
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1">
          <GameGrid onCellClick={handleCellClick} />
        </div>
        
        <div className="w-80 border-l border-game-neutral flex flex-col">
          <div className="flex-1 overflow-auto">
            <GameControls />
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
