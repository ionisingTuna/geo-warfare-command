
import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/contexts/GameContext';

const NavigationControls: React.FC = () => {
  const { deselectAll } = useGame();

  return (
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
  );
};

export default NavigationControls;
