
import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Position } from '@/types/game';
import GameUnit from './GameUnit';
import GameBuilding from './GameBuilding';
import GameTerrain from './GameTerrain';
import ResourceHarvestEffect from './ResourceHarvestEffect';

interface GameGridProps {
  onCellClick: (position: Position) => void;
  zoom: number;
  panPosition: { x: number, y: number };
  onPanChange: (newPosition: { x: number, y: number }) => void;
  onZoomChange: (newZoom: number) => void;
  minZoom: number;
  maxZoom: number;
}

const GameGrid: React.FC<GameGridProps> = ({ 
  onCellClick, 
  zoom, 
  panPosition,
  onPanChange,
  onZoomChange,
  minZoom,
  maxZoom
}) => {
  const { gameState, selectedUnits, attack, harvestEffects, removeHarvestEffect, buildStructure } = useGame();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number, y: number } | null>(null);
  const [draggedBuilding, setDraggedBuilding] = useState<string | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<Position | null>(null);

  if (!gameState) {
    return null;
  }

  const { units, buildings } = gameState;

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    
    if (e.dataTransfer.types.includes('building')) {
      const rect = e.currentTarget.getBoundingClientRect();
      
      // Calculate grid position based on mouse position, accounting for zoom and pan
      const x = ((e.clientX - rect.left) / zoom - panPosition.x / zoom) / (rect.width / zoom) * 30;
      const y = ((e.clientY - rect.top) / zoom - panPosition.y / zoom) / (rect.height / zoom) * 30;
      
      setDragOverPosition({ x: Math.floor(x), y: Math.floor(y) });
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('building')) {
      setDraggedBuilding(e.dataTransfer.getData('building'));
    }
  };

  const handleDragLeave = () => {
    setDragOverPosition(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    
    const buildingType = e.dataTransfer.getData('building');
    if (!buildingType) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Calculate grid position based on drop position, accounting for zoom and pan
    const x = ((e.clientX - rect.left) / zoom - panPosition.x / zoom) / (rect.width / zoom) * 30;
    const y = ((e.clientY - rect.top) / zoom - panPosition.y / zoom) / (rect.height / zoom) * 30;
    
    // Place building at the grid position
    buildStructure(buildingType, { x: Math.floor(x), y: Math.floor(y) });
    
    // Reset states
    setDraggedBuilding(null);
    setDragOverPosition(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // If we just finished dragging, don't register this as a click
    if (isDragging) return;

    if (!gameState) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Adjust for zoom and pan to get the true game grid coordinates
    const x = ((e.clientX - rect.left) / zoom - panPosition.x / zoom) / (rect.width / zoom) * 30;
    const y = ((e.clientY - rect.top) / zoom - panPosition.y / zoom) / (rect.height / zoom) * 30;
    
    // Check if there's a unit at this position
    const unitAtPosition = units.find(
      unit => {
        const unitX = Math.floor(unit.position.x);
        const unitY = Math.floor(unit.position.y);
        return Math.abs(unitX - x) < 0.5 && Math.abs(unitY - y) < 0.5;
      }
    );
    
    // Check if a unit is selected
    const hasSelectedUnit = selectedUnits.length > 0;
    
    // If there's a unit at the clicked position and a unit is already selected
    if (unitAtPosition && hasSelectedUnit) {
      // If units are from different factions, initiate attack
      if (unitAtPosition.faction !== selectedUnits[0].faction) {
        attack(selectedUnits[0].id, unitAtPosition.id);
        return;
      }
    }
    
    // Forward the click to the parent handler for default behavior
    onCellClick({ x, y });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(false);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStart) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    // Only start dragging if the mouse has moved a significant amount
    if (!isDragging && (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5)) {
      setIsDragging(true);
    }
    
    if (isDragging) {
      onPanChange({
        x: panPosition.x + deltaX,
        y: panPosition.y + deltaY
      });
      
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setDragStart(null);
    // Keep isDragging true for a short time to prevent click events
    setTimeout(() => setIsDragging(false), 50);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    
    // Get mouse position relative to the container
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Calculate zoom change based on wheel direction
    const zoomDelta = e.deltaY < 0 ? 0.1 : -0.1;
    const newZoom = Math.max(minZoom, Math.min(maxZoom, zoom + zoomDelta));
    
    // Only proceed if zoom actually changed
    if (newZoom !== zoom) {
      // Calculate new pan position to keep the point under the mouse in the same place
      const zoomFactor = newZoom / zoom;
      const panDeltaX = mouseX - (mouseX * zoomFactor);
      const panDeltaY = mouseY - (mouseY * zoomFactor);
      
      // Update zoom and pan position
      onZoomChange(newZoom);
      onPanChange({
        x: panPosition.x + panDeltaX,
        y: panPosition.y + panDeltaY
      });
    }
  };

  // Add event listeners to handle pan even when mouse goes out of bounds
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setDragStart(null);
      setTimeout(() => setIsDragging(false), 50);
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-game-dark overflow-hidden relative cursor-grab active:cursor-grabbing"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div 
        className="absolute w-full h-full"
        style={{ 
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          left: `${panPosition.x}px`,
          top: `${panPosition.y}px`
        }}
      >
        {/* Visual terrain background */}
        <div className="w-full h-full grid grid-cols-30 grid-rows-30">
          {gameState.grid.map((row, y) => 
            row.map((cell, x) => (
              <GameTerrain 
                key={`${x}-${y}`} 
                cell={cell} 
                className={`${
                  !cell.visible && !cell.explored ? 'fog-of-war' : 
                  !cell.visible && cell.explored ? 'semi-fog' : ''
                } ${
                  dragOverPosition && 
                  x === dragOverPosition.x && 
                  y === dragOverPosition.y ? 
                  'outline outline-2 outline-game-accent' : ''
                }`}
              />
            ))
          )}
        </div>

        {/* Drag preview overlay */}
        {draggedBuilding && dragOverPosition && (
          <div 
            className="absolute border-2 border-game-accent bg-game-accent bg-opacity-30 pointer-events-none"
            style={{
              left: `${dragOverPosition.x * 100 / 30}%`, 
              top: `${dragOverPosition.y * 100 / 30}%`,
              width: `${(draggedBuilding === 'Headquarters' ? 3 : draggedBuilding === 'Tower' ? 1 : 2) * 100 / 30}%`,
              height: `${(draggedBuilding === 'Headquarters' ? 3 : 2) * 100 / 30}%`,
              zIndex: 20
            }}
          />
        )}

        {/* Buildings with absolute positioning */}
        {buildings.map(building => {
          const cellVisible = gameState.grid[Math.floor(building.position.y)]?.[Math.floor(building.position.x)]?.visible;
          const cellExplored = gameState.grid[Math.floor(building.position.y)]?.[Math.floor(building.position.x)]?.explored;
          
          if (!cellVisible && !cellExplored) return null;
          
          return (
            <GameBuilding 
              key={building.id} 
              building={building} 
              isVisible={!!cellVisible}
            />
          );
        })}
          
        {/* Units with absolute positioning */}
        {units.map(unit => {
          const cellY = Math.floor(unit.position.y);
          const cellX = Math.floor(unit.position.x);
          const cellVisible = gameState.grid[cellY]?.[cellX]?.visible;
          const cellExplored = gameState.grid[cellY]?.[cellX]?.explored;
          
          if (!cellVisible && !cellExplored) return null;
          
          return (
            <GameUnit 
              key={unit.id} 
              unit={unit} 
              isVisible={!!cellVisible}
            />
          );
        })}

        {/* Resource harvest effects */}
        {harvestEffects.map(effect => (
          <ResourceHarvestEffect 
            key={effect.id}
            position={effect.workerPosition}
            targetPosition={effect.resourcePosition}
            resourceType={effect.resourceType}
            onComplete={() => removeHarvestEffect(effect.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default GameGrid;
