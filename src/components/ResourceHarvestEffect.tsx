
import React, { useEffect, useState } from 'react';
import { Position } from '@/types/game';

interface ResourceHarvestEffectProps {
  position: Position;
  targetPosition: Position;
  resourceType: string;
  onComplete: () => void;
}

const ResourceHarvestEffect: React.FC<ResourceHarvestEffectProps> = ({ 
  position, 
  targetPosition,
  resourceType,
  onComplete 
}) => {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    const startTime = Date.now();
    const duration = 1000; // animation duration in ms
    
    const animateHarvest = () => {
      const elapsed = Date.now() - startTime;
      const nextProgress = Math.min(elapsed / duration, 1);
      
      setProgress(nextProgress);
      
      if (nextProgress < 1) {
        requestAnimationFrame(animateHarvest);
      } else {
        onComplete();
      }
    };
    
    requestAnimationFrame(animateHarvest);
    
    return () => {
      // Cleanup if needed
    };
  }, [onComplete]);
  
  // Calculate current position based on progress
  const currentX = position.x + (targetPosition.x - position.x) * progress;
  const currentY = position.y + (targetPosition.y - position.y) * progress;
  
  // Calculate position as percentage of the grid
  const posX = (currentX * (100 / 30));
  const posY = (currentY * (100 / 30));
  
  return (
    <div 
      className="absolute z-30 w-1.5 h-1.5 rounded-full animate-pulse"
      style={{
        left: `${posX}%`,
        top: `${posY}%`,
        backgroundColor: resourceType === 'minerals' ? '#9b87f5' : '#7be9fc',
        boxShadow: `0 0 5px ${resourceType === 'minerals' ? '#9b87f5' : '#7be9fc'}`
      }}
    />
  );
};

export default ResourceHarvestEffect;
