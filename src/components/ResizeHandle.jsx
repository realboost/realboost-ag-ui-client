import React, { useCallback, useEffect, useState } from 'react';
import { GripHorizontal } from 'lucide-react';

/**
 * Horizontal resize handle for dragging to resize panels
 * Drag up to increase height, drag down to decrease height
 */
const ResizeHandle = ({ onResize, minHeight = 100, maxHeight = 600 }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
    setStartY(e.clientY);
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;

    const delta = startY - e.clientY;
    setStartY(e.clientY);
    onResize(delta);
  }, [isDragging, startY, onResize]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners when dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      // Prevent text selection while dragging
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'ns-resize';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div
      onMouseDown={handleMouseDown}
      className={`
        h-2 flex items-center justify-center cursor-ns-resize
        border-t border-indigo-500/20 bg-slate-900/80
        hover:bg-indigo-500/10 transition-colors
        ${isDragging ? 'bg-indigo-500/20' : ''}
      `}
    >
      <div className="flex items-center gap-0.5">
        <GripHorizontal
          size={14}
          className={`text-slate-600 ${isDragging ? 'text-indigo-400' : ''}`}
        />
      </div>
    </div>
  );
};

export default ResizeHandle;
