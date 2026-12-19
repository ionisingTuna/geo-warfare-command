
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
  const boardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number, y: number } | null>(null);
  const [dragOverPosition, setDragOverPosition] = useState<Position | null>(null);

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

  if (!gameState) {
    return null;
  }

  const { units, buildings, grid } = gameState;

  const getTileAtPoint = (clientX: number, clientY: number): Position | null => {
    // The board's rendered bounds already include the camera's pan and zoom.
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0 ||
        clientX < rect.left || clientX >= rect.right ||
        clientY < rect.top || clientY >= rect.bottom) {
      return null;
    }

    const y = Math.floor((clientY - rect.top) / rect.height * grid.length);
    const row = grid[y];
    if (!row?.length) return null;
    const x = Math.floor((clientX - rect.left) / rect.width * row.length);
    return row[x] ? { x, y } : null;
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('building')) return;

    const position = getTileAtPoint(e.clientX, e.clientY);
    setDragOverPosition(position);
    if (position) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) {
      setDragOverPosition(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    setDragOverPosition(null);
    const buildingType = e.dataTransfer.getData('building');
    if (!buildingType) return;

    e.preventDefault();
    const position = getTileAtPoint(e.clientX, e.clientY);
    if (position) buildStructure(buildingType, position);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) return;

    const position = getTileAtPoint(e.clientX, e.clientY);
    if (!position) return;

    const unitAtPosition = units.find(unit =>
      Math.floor(unit.position.x) === position.x && Math.floor(unit.position.y) === position.y
    );
    const selectedUnit = selectedUnits[0];
    if (unitAtPosition && selectedUnit && unitAtPosition.faction !== selectedUnit.faction) {
      attack(selectedUnit.id, unitAtPosition.id);
      return;
    }

    onCellClick(position);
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
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div 
        ref={boardRef}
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
          {grid.map((row, y) =>
            row.map((cell, x) => (
              <div
                key={`${x}-${y}`}
                className={`relative ${
                  dragOverPosition?.x === x && dragOverPosition.y === y
                    ? 'z-10 outline outline-2 -outline-offset-2 outline-game-accent'
                    : ''
                }`}
              >
                <GameTerrain cell={cell} />
              </div>
            ))
          )}
        </div>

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
