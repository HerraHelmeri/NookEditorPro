import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Block, BlockType, DocumentSettings, Shape } from '../types';
import { BlockComponent } from './Block';
import { SlashMenu } from './SlashMenu';
import { ShapeLayer, ShapeControls } from './ShapeLayer';

interface EditorProps {
  viewMode?: 'screen' | 'print';
  settings: DocumentSettings;
  blocks: Block[];
  focusedBlockId: string | null;
  setFocusedBlockId: (id: string | null) => void;
  updateBlock: (id: string, content: string, properties?: any) => void;
  addBlock: (afterId: string, type?: BlockType, content?: string) => void;
  addBlocks: (afterId: string, blocks: Partial<Block>[]) => void;
  removeBlock: (id: string) => void;
  reorderBlocks: (from: number, to: number) => void;
  
  // Shape Props
  shapes: Shape[];
  selectedShapeId: string | null;
  onSelectShape: (id: string | null) => void;
  onUpdateShape: (id: string, updates: Partial<Shape>) => void;
  onAddShape: (type: 'rectangle' | 'circle') => void;
}

interface SlashMenuState {
  isOpen: boolean;
  mode: 'inline' | 'popup';
  position: { top: number; left: number } | null;
  triggerBlockId: string | null;
  query: string;
}

export const Editor: React.FC<EditorProps> = ({ 
    viewMode = 'screen', 
    settings,
    blocks,
    focusedBlockId,
    setFocusedBlockId,
    updateBlock,
    addBlock,
    addBlocks,
    removeBlock,
    reorderBlocks,
    shapes,
    selectedShapeId,
    onSelectShape,
    onUpdateShape,
    onAddShape
}) => {
  const [slashMenuState, setSlashMenuState] = useState<SlashMenuState>({ 
    isOpen: false, 
    mode: 'inline',
    position: null, 
    triggerBlockId: null,
    query: ''
  });
  
  const pageRef = useRef<HTMLDivElement>(null);
  const [pageDimensions, setPageDimensions] = useState({ width: 0, height: 0 });
  const ignoreClickRef = useRef(false);

  // Monitor page dimensions for snapping (Update on resize or settings change)
  useEffect(() => {
      const updateDimensions = () => {
        if (pageRef.current) {
            const { width, height } = pageRef.current.getBoundingClientRect();
            setPageDimensions({ width, height });
        }
      };

      // Initial measure
      updateDimensions();

      window.addEventListener('resize', updateDimensions);
      return () => window.removeEventListener('resize', updateDimensions);
  }, [settings.pageWidth, viewMode]);

  // --- Handlers ---

  const handleUpdateBlock = useCallback((id: string, content: string, properties?: any) => {
      const match = content.match(/(?:^|\s)\/([^/]*)$/);
      
      if (match && !slashMenuState.isOpen) {
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              const rect = range.getBoundingClientRect();
              setSlashMenuState({
                  isOpen: true,
                  mode: 'inline',
                  position: { top: rect.bottom + window.scrollY + 8, left: rect.left + window.scrollX },
                  triggerBlockId: id,
                  query: match[1] // Text after slash
              });
          }
      } else if (slashMenuState.isOpen && slashMenuState.mode === 'inline' && slashMenuState.triggerBlockId === id) {
          if (match) {
             setSlashMenuState(prev => ({ ...prev, query: match[1] }));
          } else {
             setSlashMenuState({ isOpen: false, mode: 'inline', position: null, triggerBlockId: null, query: '' });
          }
      }
      
      updateBlock(id, content, properties);
  }, [updateBlock, slashMenuState]);

  const handleOpenMenuViaButton = useCallback((blockId: string, anchorEl: HTMLElement) => {
      const rect = anchorEl.getBoundingClientRect();
      setSlashMenuState({
          isOpen: true,
          mode: 'popup',
          position: { top: rect.bottom + window.scrollY + 8, left: rect.left + window.scrollX },
          triggerBlockId: blockId,
          query: ''
      });
  }, []);

  const handleSlashSelect = (type: BlockType) => {
      if (slashMenuState.triggerBlockId) {
          const id = slashMenuState.triggerBlockId;
          const block = blocks.find(b => b.id === id);

          // Handle Shape Insertion special cases
          if (type === BlockType.SHAPE_RECTANGLE || type === BlockType.SHAPE_CIRCLE) {
              onAddShape(type === BlockType.SHAPE_RECTANGLE ? 'rectangle' : 'circle');
              
              // Clean up the slash command text if inline
              if (slashMenuState.mode === 'inline' && block) {
                  const newContent = block.content.replace(/(?:^|\s)\/[^/]*$/, '');
                  updateBlock(id, newContent);
              }
              
              setSlashMenuState({ isOpen: false, mode: 'inline', position: null, triggerBlockId: null, query: '' });
              return;
          }
          
          if (block) {
            if (slashMenuState.mode === 'inline') {
                const newContent = block.content.replace(/(?:^|\s)\/[^/]*$/, '');
                updateBlock(id, newContent, { type });
            } else {
                if (block.content.trim() === '') {
                     updateBlock(id, '', { type });
                } else {
                     addBlock(id, type);
                }
            }
          }

          setSlashMenuState({ isOpen: false, mode: 'inline', position: null, triggerBlockId: null, query: '' });
          
          if (slashMenuState.mode === 'inline' || (block && block.content.trim() === '')) {
             setFocusedBlockId(id);
          }
      }
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent, id: string) => {
    const isMod = e.metaKey || e.ctrlKey;
    const isShift = e.shiftKey;

    if (isMod && e.altKey) {
        if (e.key === '1') { e.preventDefault(); handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.HEADING_1 }); return; }
        if (e.key === '2') { e.preventDefault(); handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.HEADING_2 }); return; }
        if (e.key === '3') { e.preventDefault(); handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.HEADING_3 }); return; }
        if (e.key === '0') { e.preventDefault(); handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.PARAGRAPH }); return; }
    }
    
    if (isMod && isShift) {
        if (e.key === 'U' || e.key === 'L') { 
             e.preventDefault(); 
             handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.BULLET_LIST }); 
             return; 
        }
        if (e.key === 'O') {
             e.preventDefault(); 
             handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.NUMBERED_LIST }); 
             return; 
        }
        if (e.key === 'I') {
             e.preventDefault();
             handleUpdateBlock(id, blocks.find(b=>b.id===id)?.content || '', { type: BlockType.IMAGE }); 
             return;
        }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      if (slashMenuState.isOpen) return;

      e.preventDefault();
      
      const currentBlock = blocks.find(b => b.id === id);
      if (!currentBlock) return;

      // Logic: Split Block vs Add Block
      const selection = window.getSelection();
      
      let contentAfterCursor = "";
      
      // Extract split content if we have a selection range
      if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          
          if (range.collapsed) {
              const rangeAfter = range.cloneRange();
              rangeAfter.selectNodeContents(range.endContainer.nodeType === Node.TEXT_NODE ? range.endContainer.parentNode! : range.endContainer);
              rangeAfter.setStart(range.endContainer, range.endOffset);
              
              const fragment = rangeAfter.cloneContents();
              const div = document.createElement('div');
              div.appendChild(fragment);
              contentAfterCursor = div.innerHTML;
          }
      }

      // Determine next type
      let nextType = BlockType.PARAGRAPH;
      if (currentBlock.type === BlockType.BULLET_LIST || currentBlock.type === BlockType.NUMBERED_LIST || currentBlock.type === BlockType.TODO) {
          if (currentBlock.content.trim() === '') {
              // If list item is empty, pressing enter turns it into a paragraph
              handleUpdateBlock(id, '', { type: BlockType.PARAGRAPH });
              return;
          }
          nextType = currentBlock.type;
      }
      
      addBlock(id, nextType, contentAfterCursor);

    } else if (e.key === 'Backspace') {
      const selection = window.getSelection();
      if (selection && selection.anchorOffset === 0 && selection.isCollapsed) {
          const index = blocks.findIndex(b => b.id === id);
          if (index > 0) {
              e.preventDefault();
              const currentBlock = blocks[index];
              const prevBlock = blocks[index - 1];
              // Merge logic
              const mergedContent = prevBlock.content + currentBlock.content;
              handleUpdateBlock(prevBlock.id, mergedContent);
              removeBlock(id);
          }
      }
    } else if (e.key === 'ArrowUp') {
        if (slashMenuState.isOpen) return;

        const index = blocks.findIndex(b => b.id === id);
        if (index > 0) {
            const selection = window.getSelection();
             if (selection && selection.anchorOffset === 0) {
                e.preventDefault();
                setFocusedBlockId(blocks[index - 1].id);
            }
        }
    } else if (e.key === 'ArrowDown') {
        if (slashMenuState.isOpen) return;

        const index = blocks.findIndex(b => b.id === id);
        if (index < blocks.length - 1) {
             const selection = window.getSelection();
             const currentBlock = blocks[index];
             if (selection && selection.anchorOffset >= currentBlock.content.length) {
                  e.preventDefault();
                  setFocusedBlockId(blocks[index + 1].id);
             }
        }
    }
  }, [blocks, addBlock, removeBlock, handleUpdateBlock, setFocusedBlockId, slashMenuState]);

  // Drag and Drop handlers
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);

  const onDragStart = (e: React.DragEvent, id: string) => {
      setDraggedBlockId(id);
      e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent, id: string) => {
      e.preventDefault(); 
  };

  const onDrop = (e: React.DragEvent, targetId: string) => {
      e.preventDefault();
      if (!draggedBlockId || draggedBlockId === targetId) return;
      
      const fromIndex = blocks.findIndex(b => b.id === draggedBlockId);
      const toIndex = blocks.findIndex(b => b.id === targetId);
      
      if (fromIndex !== -1 && toIndex !== -1) {
          reorderBlocks(fromIndex, toIndex);
      }
      setDraggedBlockId(null);
  };

  const isPrint = viewMode === 'print';
  const pageBase = "transition-all duration-300 ease-in-out relative";
  const pageColors = isPrint 
    ? "bg-white text-black shadow-none" 
    : "bg-neutral-800 text-neutral-100 border border-white/5 shadow-md";

  const dynamicStyles = {
    width: settings.pageWidth === '100%' ? '100%' : settings.pageWidth,
    maxWidth: settings.pageWidth === '100%' ? 'none' : undefined,
    minHeight: '1056px',
  };

  const contentStyles = {
      paddingLeft: isPrint ? '96px' : `${settings.pageInset}px`,
      paddingRight: isPrint ? '96px' : `${settings.pageInset}px`,
      paddingTop: isPrint ? '96px' : `${settings.pageInset}px`,
      paddingBottom: isPrint ? '96px' : `${settings.pageInset}px`,
      fontFamily: settings.fontFamily === 'serif' ? 'Times New Roman, serif' : settings.fontFamily === 'mono' ? 'SFMono-Regular, monospace' : 'inherit',
      fontSize: `${settings.fontSize}px`,
      lineHeight: settings.lineHeight,
      letterSpacing: `${settings.letterSpacing}px`
  }

  let listSequence = 0;

  const handleShapeMouseDown = useCallback(() => {
      ignoreClickRef.current = true;
      setTimeout(() => { ignoreClickRef.current = false; }, 200);
  }, []);

  const handlePageClick = (e: React.MouseEvent) => {
      if (ignoreClickRef.current) {
          ignoreClickRef.current = false;
          return;
      }
      
      const blockElements = document.querySelectorAll('[data-block-id]');
      let closestBlockId: string | null = null;
      let minDistance = Infinity;
      const clickY = e.clientY;

      blockElements.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const centerY = rect.top + rect.height / 2;
          const dist = Math.abs(clickY - centerY);
          
          if (clickY >= rect.top - 10 && clickY <= rect.bottom + 10) {
              if (dist < minDistance) {
                  minDistance = dist;
                  closestBlockId = el.getAttribute('data-block-id');
              }
          }
      });

      if (closestBlockId) {
          setFocusedBlockId(closestBlockId);
      } else {
          onSelectShape(null);
          if (blocks.length > 0 && clickY > blockElements[blockElements.length-1].getBoundingClientRect().bottom) {
             setFocusedBlockId(blocks[blocks.length-1].id);
          } else {
             setFocusedBlockId(null);
          }
      }
  };

  return (
    <div 
        ref={pageRef}
        className={`${pageBase} ${pageColors}`}
        style={dynamicStyles}
        onClick={handlePageClick}
    >
      <ShapeLayer 
         shapes={shapes} 
         selectedShapeId={selectedShapeId}
         onSelectShape={onSelectShape}
         onUpdateShape={onUpdateShape}
         pageWidth={pageDimensions.width}
         pageHeight={pageDimensions.height}
         onShapeMouseDown={handleShapeMouseDown}
      />

      <div 
        className="relative z-10 space-y-1 pointer-events-none" 
        style={contentStyles}
      >
        {blocks.map((block) => {
          if (block.type === BlockType.NUMBERED_LIST) {
              listSequence++;
          } else {
              listSequence = 0;
          }

          return (
            <BlockComponent
              key={block.id}
              block={block}
              isFocused={focusedBlockId === block.id}
              updateBlock={handleUpdateBlock}
              addBlock={addBlock}
              addBlocks={addBlocks}
              removeBlock={removeBlock}
              onFocus={setFocusedBlockId}
              onKeyDown={handleKeyDown}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onOpenMenu={handleOpenMenuViaButton}
              viewMode={viewMode}
              indexInList={block.type === BlockType.NUMBERED_LIST ? listSequence : undefined}
            />
          );
        })}

        <div className="h-32 -z-10 cursor-text pointer-events-none"></div>
      </div>

      <ShapeControls 
         shapes={shapes} 
         selectedShapeId={selectedShapeId}
         onSelectShape={onSelectShape}
         onUpdateShape={onUpdateShape}
         pageWidth={pageDimensions.width}
         pageHeight={pageDimensions.height}
      />

      {slashMenuState.isOpen && (
          <>
            <div className="fixed inset-0 z-40 pointer-events-auto" onClick={() => setSlashMenuState({ ...slashMenuState, isOpen: false, query: '' })}></div>
            <SlashMenu 
                position={slashMenuState.position} 
                onSelect={handleSlashSelect} 
                onClose={() => setSlashMenuState({ ...slashMenuState, isOpen: false, query: '' })}
                query={slashMenuState.query}
                mode={slashMenuState.mode}
            />
          </>
      )}
    </div>
  );
};