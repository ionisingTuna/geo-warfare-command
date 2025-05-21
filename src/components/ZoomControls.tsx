
import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface ZoomControlsProps {
  zoom: number;
  minZoom: number;
  maxZoom: number;
  onZoomChange: (zoom: number) => void;
}

const ZoomControls: React.FC<ZoomControlsProps> = ({ 
  zoom, 
  minZoom, 
  maxZoom, 
  onZoomChange 
}) => {
  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + 0.25, maxZoom);
    onZoomChange(newZoom);
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - 0.25, minZoom);
    onZoomChange(newZoom);
  };

  const handleSliderChange = (value: number[]) => {
    onZoomChange(value[0]);
  };

  return (
    <div className="flex items-center gap-2 bg-game-dark-charcoal p-2 rounded-md">
      <Button 
        variant="outline" 
        size="sm"
        className="p-1 h-auto bg-game-dark text-game-light hover:bg-game-accent"
        onClick={handleZoomOut}
        disabled={zoom <= minZoom}
      >
        <ZoomOut size={16} />
      </Button>
      
      <Slider
        value={[zoom]}
        min={minZoom}
        max={maxZoom}
        step={0.1}
        onValueChange={handleSliderChange}
        className="w-24"
      />
      
      <Button 
        variant="outline" 
        size="sm"
        className="p-1 h-auto bg-game-dark text-game-light hover:bg-game-accent"
        onClick={handleZoomIn}
        disabled={zoom >= maxZoom}
      >
        <ZoomIn size={16} />
      </Button>
      
      <span className="text-xs text-game-light ml-1">
        {Math.round(zoom * 100)}%
      </span>
    </div>
  );
};

export default ZoomControls;
