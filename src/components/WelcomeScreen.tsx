
import React from 'react';
import { Button } from '@/components/ui/button';

interface WelcomeScreenProps {
  onStartGame: (players: number) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStartGame }) => {
  return (
    <div className="fixed inset-0 bg-game-dark flex flex-col items-center justify-center z-50">
      <div className="max-w-md w-full p-8 bg-game-dark-charcoal rounded-lg shadow-lg border border-game-accent">
        <h1 className="text-4xl font-bold mb-8 text-game-accent text-center">
          TACTICAL CONTROL
        </h1>
        
        <div className="space-y-4 mb-8">
          <p className="text-center text-game-light">
            A minimalist real-time strategy game inspired by classic RTS mechanics.
          </p>
          <p className="text-center text-game-neutral">
            Command your units, harvest resources, and outmaneuver your enemies.
          </p>
        </div>
        
        <div className="flex flex-col space-y-4">
          <Button 
            onClick={() => onStartGame(2)}
            className="bg-game-accent hover:bg-game-accent-light text-white py-3"
          >
            New Game (2 Players)
          </Button>
          
          <Button
            variant="outline"
            className="border-game-accent text-game-accent hover:bg-game-dark hover:text-game-accent-light"
          >
            Settings
          </Button>
          
          <Button
            variant="ghost"
            className="text-game-neutral hover:text-game-light hover:bg-transparent"
          >
            Credits
          </Button>
        </div>
        
        <div className="mt-8 text-center text-xs text-game-neutral">
          <p>Version 0.1 Beta</p>
          <p>© 2025 Tactical Control</p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
