import React, { useRef, useState, useEffect } from 'react';
import { Shape } from '../types';

interface CommonShapeProps {
  shapes: Shape[];
  selectedShapeId: string | null;
  onSelectShape: (id: string | null) => void;
  onUpdateShape: (id: string, updates: Partial<Shape>) => void;
  pageWidth: number;
  pageHeight: number;
  onShapeMouseDown?: () => void;
}

// --- CONSTANTS ---
const PAGE_INSET = 96;
const SNAP_THRESHOLD = 15;
const HANDLE_SIZE = 12;

// --- HELPER: Snapping Logic ---
const calculateSnap = (
    val: number, 
    guides: number[]
): { val: number; snapped: boolean; guide?: number } => {
    let closestDist = SNAP_THRESHOLD;
    let closestGuide: number | undefined;

    for (const guide of guides) {
        const dist = Math.abs(val - guide);
        if (dist < closestDist) {
            closestDist = dist;
            closestGuide = guide;
        }
    }

    if (closestGuide !== undefined) {
        return { val: closestGuide, snapped: true, guide: closestGuide };
    }
    return { val, snapped: false };
};

// --- COMPONENT: Background Visuals ---
export const ShapeLayer: React.FC<CommonShapeProps> = ({
  shapes,
  selectedShapeId,
  onSelectShape,
  onShapeMouseDown
}) => {
  return (
    <div className="absolute inset-0 z-0 overflow-visible pointer-events-none">
        {shapes.map(shape => {
            // Calculate Border Radius CSS
            let borderRadius = `${shape.borderRadius}px`;
            if (shape.useIndividualBorderRadius && shape.borderRadiusIndividual) {
                const { tl, tr, br, bl } = shape.borderRadiusIndividual;
                borderRadius = `${tl}px ${tr}px ${br}px ${bl}px`;
            }

            // Calculate Border CSS
            const borderStyle = shape.strokeStyle === 'none' ? 'none' : `${shape.strokeWidth}px ${shape.strokeStyle} ${shape.strokeColor}`;

            return (
                <div
                    key={shape.id}
                    className="absolute transition-opacity"
                    style={{
                        transform: `translate(${shape.x}px, ${shape.y}px) rotate(${shape.rotation}deg)`,
                        width: shape.width,
                        height: shape.height,
                        pointerEvents: shape.locked ? 'none' : 'auto', 
                        cursor: 'default',
                        zIndex: 1
                    }}
                    onMouseDown={(e) => {
                        if (shape.locked) return;
                        onShapeMouseDown?.();
                        e.stopPropagation(); 
                        e.preventDefault(); 
                        onSelectShape(shape.id);
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <div 
                        className="w-full h-full shadow-sm transition-shadow box-border"
                        style={{
                            borderRadius: borderRadius,
                            background: shape.backgroundColor,
                            opacity: shape.opacity,
                            border: borderStyle,
                        }}
                    />
                </div>
            );
        })}
    </div>
  );
};

// --- COMPONENT: Foreground Controls (High Z-Index) ---
export const ShapeControls: React.FC<CommonShapeProps> = ({
  shapes,
  selectedShapeId,
  onUpdateShape,
  onSelectShape,
  pageWidth,
  pageHeight
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [resizeHandle, setResizeHandle] = useState<string | null>(null);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [initialShape, setInitialShape] = useState<Shape | null>(null);
    const [snapLines, setSnapLines] = useState<{ x?: number, y?: number }>({});

    const activeShape = shapes.find(s => s.id === selectedShapeId);

    // -- Interaction Handlers --

    const handleMouseDown = (e: React.MouseEvent, handle?: string) => {
        e.stopPropagation();
        e.preventDefault(); // Prevent text selection
        
        if (!activeShape || activeShape.locked) return;

        setDragStart({ x: e.clientX, y: e.clientY });
        setInitialShape({ ...activeShape });
        
        if (handle) {
            setResizeHandle(handle);
        } else {
            setIsDragging(true);
        }
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!initialShape || (!isDragging && !resizeHandle)) return;
            
            e.preventDefault();

            const deltaX = e.clientX - dragStart.x;
            const deltaY = e.clientY - dragStart.y;
            
            let newX = initialShape.x;
            let newY = initialShape.y;
            let newW = initialShape.width;
            let newH = initialShape.height;

            let snapXLine: number | undefined;
            let snapYLine: number | undefined;

            // Define Guides (Edges, Center, Margins)
            const xGuides = [
                0, 
                PAGE_INSET, 
                pageWidth / 2, 
                pageWidth - PAGE_INSET, 
                pageWidth
            ];
            
            const yGuides = [
                0, 
                PAGE_INSET,
                pageHeight - PAGE_INSET,
                pageHeight
            ]; 

            if (isDragging) {
                // --- DRAGGING LOGIC ---
                let proposedX = initialShape.x + deltaX;
                let proposedY = initialShape.y + deltaY;

                // Snap Center X
                const centerX = proposedX + newW / 2;
                const snapCenter = calculateSnap(centerX, xGuides);
                
                if (snapCenter.snapped) {
                    proposedX = snapCenter.val - newW / 2;
                    snapXLine = snapCenter.guide;
                } else {
                    // Snap Left Edge
                    const snapLeft = calculateSnap(proposedX, xGuides);
                    if (snapLeft.snapped) {
                        proposedX = snapLeft.val;
                        snapXLine = snapLeft.guide;
                    } else {
                        // Snap Right Edge
                        const snapRight = calculateSnap(proposedX + newW, xGuides);
                        if (snapRight.snapped) {
                            proposedX = snapRight.val - newW;
                            snapXLine = snapRight.guide;
                        }
                    }
                }
                
                // Snap Top Edge
                const snapTop = calculateSnap(proposedY, yGuides);
                if (snapTop.snapped) {
                    proposedY = snapTop.val;
                    snapYLine = snapTop.guide;
                }

                newX = proposedX;
                newY = proposedY;

            } else if (resizeHandle) {
                // --- RESIZING LOGIC ---
                
                // 1. Calculate Raw New Edges based on Handle
                let rawTop = initialShape.y;
                let rawBottom = initialShape.y + initialShape.height;
                let rawLeft = initialShape.x;
                let rawRight = initialShape.x + initialShape.width;

                if (resizeHandle.includes('n')) rawTop += deltaY;
                if (resizeHandle.includes('s')) rawBottom += deltaY;
                if (resizeHandle.includes('w')) rawLeft += deltaX;
                if (resizeHandle.includes('e')) rawRight += deltaX;

                // 2. Snap Edges (Prioritize Document Edges)
                if (resizeHandle.includes('w')) {
                    const s = calculateSnap(rawLeft, xGuides);
                    if (s.snapped) { rawLeft = s.val; snapXLine = s.guide; }
                }
                if (resizeHandle.includes('e')) {
                    const s = calculateSnap(rawRight, xGuides);
                    if (s.snapped) { rawRight = s.val; snapXLine = s.guide; }
                }
                if (resizeHandle.includes('n')) {
                    const s = calculateSnap(rawTop, yGuides);
                    if (s.snapped) { rawTop = s.val; snapYLine = s.guide; }
                }
                if (resizeHandle.includes('s')) {
                    const s = calculateSnap(rawBottom, yGuides);
                    if (s.snapped) { rawBottom = s.val; snapYLine = s.guide; }
                }

                // 3. Convert back to X/Y/W/H (with min constraints)
                const MIN_SIZE = 20;

                // Horizontal Re-calc
                if (resizeHandle.includes('w')) {
                    const maxLeft = (initialShape.x + initialShape.width) - MIN_SIZE;
                    newX = Math.min(rawLeft, maxLeft);
                    newW = (initialShape.x + initialShape.width) - newX;
                } else if (resizeHandle.includes('e')) {
                    newW = Math.max(MIN_SIZE, rawRight - initialShape.x);
                }

                // Vertical Re-calc
                if (resizeHandle.includes('n')) {
                    const maxTop = (initialShape.y + initialShape.height) - MIN_SIZE;
                    newY = Math.min(rawTop, maxTop);
                    newH = (initialShape.y + initialShape.height) - newY;
                } else if (resizeHandle.includes('s')) {
                    newH = Math.max(MIN_SIZE, rawBottom - initialShape.y);
                }
            }

            setSnapLines({ x: snapXLine, y: snapYLine });
            onUpdateShape(initialShape.id, { x: newX, y: newY, width: newW, height: newH });
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setResizeHandle(null);
            setSnapLines({});
        };

        if (isDragging || resizeHandle) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, resizeHandle, dragStart, initialShape, onUpdateShape, pageWidth, pageHeight]);

    if (!activeShape) return null;

    return (
        <div className="absolute inset-0 z-[50] pointer-events-none overflow-visible">
            <div
                className="absolute"
                style={{
                    transform: `translate(${activeShape.x}px, ${activeShape.y}px) rotate(${activeShape.rotation}deg)`,
                    width: activeShape.width,
                    height: activeShape.height,
                    pointerEvents: 'none' // The container is passive
                }}
            >
                {/* Drag Area */}
                <div 
                    className={`absolute inset-0 ${activeShape.locked ? 'cursor-default' : 'cursor-move'} pointer-events-auto`}
                    onMouseDown={(e) => !activeShape.locked && handleMouseDown(e)}
                    onClick={(e) => e.stopPropagation()} 
                />

                {/* Visible Selection Ring */}
                <div className={`absolute -inset-0.5 border-2 ${activeShape.locked ? 'border-red-500/50' : 'border-blue-500'} rounded-sm pointer-events-none`} />

                {/* Resize Handles - Hide if locked */}
                {!activeShape.locked && ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'].map((pos) => (
                    <div
                        key={pos}
                        className={`absolute w-3 h-3 bg-white border border-blue-500 rounded-full z-50 pointer-events-auto shadow-sm
                            ${pos === 'nw' ? '-top-1.5 -left-1.5 cursor-nw-resize' : ''}
                            ${pos === 'ne' ? '-top-1.5 -right-1.5 cursor-ne-resize' : ''}
                            ${pos === 'sw' ? '-bottom-1.5 -left-1.5 cursor-sw-resize' : ''}
                            ${pos === 'se' ? '-bottom-1.5 -right-1.5 cursor-se-resize' : ''}
                            ${pos === 'n' ? '-top-1.5 left-1/2 -translate-x-1/2 cursor-n-resize' : ''}
                            ${pos === 's' ? '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-s-resize' : ''}
                            ${pos === 'w' ? 'top-1/2 -translate-y-1/2 -left-1.5 cursor-w-resize' : ''}
                            ${pos === 'e' ? 'top-1/2 -translate-y-1/2 -right-1.5 cursor-e-resize' : ''}
                        `}
                        onMouseDown={(e) => handleMouseDown(e, pos)}
                        onClick={(e) => e.stopPropagation()}
                    />
                ))}
            </div>

            {/* Global Snapping Guides */}
            {snapLines.x !== undefined && (
                <div 
                    className="absolute top-0 bottom-0 border-l border-red-500 border-dashed z-50 pointer-events-none"
                    style={{ left: snapLines.x }}
                />
            )}
            {snapLines.y !== undefined && (
                <div 
                    className="absolute left-0 right-0 border-t border-red-500 border-dashed z-50 pointer-events-none"
                    style={{ top: snapLines.y }}
                />
            )}
        </div>
    );
};