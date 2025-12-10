import React, { useState, useEffect, useRef } from 'react';
import { BaseCanvasItem } from '../../types';

interface DraggableItemProps {
  item: BaseCanvasItem;
  canvasRef: React.RefObject<HTMLDivElement>;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, updates: Partial<BaseCanvasItem>) => void;
  children: React.ReactNode;
}

export const DraggableItem: React.FC<DraggableItemProps> = ({
  item,
  canvasRef,
  isSelected,
  onSelect,
  onUpdate,
  children,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startDims = useRef({ x: 0, y: 0, w: 0, h: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(item.id);
    if (!canvasRef.current) return;

    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startDims.current = { x: item.x, y: item.y, w: item.width, h: item.height };
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canvasRef.current) return;

    setIsResizing(true);
    startPos.current = { x: e.clientX, y: e.clientY };
    startDims.current = { x: item.x, y: item.y, w: item.width, h: item.height };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const canvasRect = canvasRef.current.getBoundingClientRect();
      const dx = (e.clientX - startPos.current.x) / canvasRect.width;
      const dy = (e.clientY - startPos.current.y) / canvasRect.height;

      if (isDragging) {
        onUpdate(item.id, {
          x: startDims.current.x + dx,
          y: startDims.current.y + dy,
        });
      } else if (isResizing) {
        // Simple bottom-right resize
        const newW = Math.max(0.05, startDims.current.w + dx);
        const newH = Math.max(0.05, startDims.current.h + dy);
        onUpdate(item.id, {
          width: newW,
          height: newH,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, item.id, onUpdate, canvasRef]);

  // Convert percentages to styles
  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${item.x * 100}%`,
    top: `${item.y * 100}%`,
    width: `${item.width * 100}%`,
    height: `${item.height * 100}%`,
    zIndex: item.zIndex,
    transform: `rotate(${item.rotation}deg)`,
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  return (
    <div 
      className={`group absolute select-none ${isSelected ? 'ring-2 ring-brand-500 z-50' : ''}`}
      style={style}
      onMouseDown={handleMouseDown}
    >
      {children}
      
      {isSelected && (
        <>
          {/* Resize Handle (Bottom Right) */}
          <div 
            className="absolute bottom-0 right-0 w-4 h-4 bg-brand-500 rounded-full cursor-se-resize -mb-2 -mr-2 z-50 border-2 border-white"
            onMouseDown={handleResizeStart}
          />
        </>
      )}
    </div>
  );
};
