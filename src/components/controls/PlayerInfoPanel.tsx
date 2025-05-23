
import React from 'react';
import { useGame } from '@/contexts/GameContext';

const PlayerInfoPanel: React.FC = () => {
  const { gameState, currentFaction } = useGame();
  
  if (!gameState) {
    return null;
  }
  
  // Find the current player
  const currentPlayer = gameState.players.find(player => player.faction === currentFaction);
  
  return (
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
  );
};

export default PlayerInfoPanel;
