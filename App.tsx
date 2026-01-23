import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { LayersPanel } from './components/LayersPanel';
import { LandingPage } from './components/LandingPage';
import { DocumentSettings, Block, BlockType, Shape, DocumentStats } from './types';
import { generateId, moveItemInArray } from './utils';
import { useHistory } from './hooks/useHistory';
import { TEMPLATES } from './templates';
import { 
  Type, 
  Square, 
  Circle, 
  Image as ImageIcon, 
  Download, 
  Printer, 
  Monitor, 
  PanelRight, 
  PanelLeft,
  Undo2,
  Redo2,
  ChevronLeft
} from 'lucide-react';

const INITIAL_BLOCKS: Block[] = [
  { id: '1', type: BlockType.HEADING_1, content: 'Product Requirements' },
  { id: '2', type: BlockType.PARAGRAPH, content: 'This document outlines the core features for the new mobile application. We are aiming for a Q4 launch.' },
  { id: '3', type: BlockType.HEADING_2, content: 'Core Features' },
  { id: '4', type: BlockType.BULLET_LIST, content: 'User Authentication (SSO)' },
  { id: '5', type: BlockType.BULLET_LIST, content: 'Real-time syncing' },
  { id: '6', type: BlockType.BULLET_LIST, content: 'Offline mode support' },
  { id: '7', type: BlockType.DIVIDER, content: '' },
  { id: '8', type: BlockType.QUOTE, content: "Quality is not an act, it is a habit." },
  { id: '9', type: BlockType.PARAGRAPH, content: '' } // Trailing empty block
];

const INITIAL_SHAPES: Shape[] = [];

// Combined state for History
interface DocState {
  blocks: Block[];
  shapes: Shape[];
}

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'landing' | 'editor'>('landing');
  const [viewMode, setViewMode] = useState<'screen' | 'print'>('screen');
  const [docTitle, setDocTitle] = useState('Product Requirements');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  
  // Document Settings
  const [docSettings, setDocSettings] = useState<DocumentSettings>({
    pageWidth: '816px',
    pageInset: 96,
    fontFamily: 'sans',
    fontSize: 16,
    lineHeight: 1.6,
    letterSpacing: 0
  });

  // History Hook
  const { state: docState, set: setDocState, undo, redo, canUndo, canRedo } = useHistory<DocState>({
    blocks: INITIAL_BLOCKS,
    shapes: INITIAL_SHAPES
  });

  const { blocks, shapes } = docState;

  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

  // --- Statistics ---
  const stats: DocumentStats = useMemo(() => {
      let chars = 0;
      let words = 0;
      blocks.forEach(b => {
          if (b.content) {
              const text = b.content.replace(/<[^>]*>/g, ''); // Strip HTML tags roughly
              chars += text.length;
              words += text.trim().split(/\s+/).filter(w => w.length > 0).length;
          }
      });
      return { chars, words };
  }, [blocks]);

  // --- Keyboard Shortcuts (Undo/Redo) ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      // Windows Redo (Ctrl+Y)
      if (isMod && e.key === 'y' && !e.shiftKey) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // --- Selection Handlers ---
  
  const handleSelectBlock = useCallback((id: string | null) => {
    if (id) {
        setSelectedShapeId(null);
        setShowRightPanel(true);
    }
    setFocusedBlockId(id);
  }, []);

  const handleSelectShape = useCallback((id: string | null) => {
    if (id) {
        setFocusedBlockId(null);
        setShowRightPanel(true);
    }
    setSelectedShapeId(id);
  }, []);

  // --- Block Actions ---

  const updateBlock = useCallback((id: string, content: string, properties?: any, skipHistory: boolean = false) => {
    setDocState(prev => ({
      ...prev,
      blocks: prev.blocks.map(b => {
        if (b.id === id) {
            let newType = b.type;
            let newProps = { ...b.properties, ...properties };
            
            if (properties && properties.type) {
                newType = properties.type;
                delete newProps.type;
            }

            return { ...b, content, type: newType, properties: newProps };
        }
        return b;
      })
    }), skipHistory);
  }, [setDocState]);

  const addBlock = useCallback((afterId: string, type: BlockType = BlockType.PARAGRAPH, content: string = '') => {
    const newBlock: Block = { id: generateId(), type, content };
    setDocState(prev => {
      const index = prev.blocks.findIndex(b => b.id === afterId);
      const newBlocks = [...prev.blocks];
      if (index === -1) {
        newBlocks.push(newBlock);
      } else {
        newBlocks.splice(index + 1, 0, newBlock);
      }
      return { ...prev, blocks: newBlocks };
    });
    // Post-update selection
    setTimeout(() => handleSelectBlock(newBlock.id), 0);
  }, [setDocState, handleSelectBlock]);

  const addBlocks = useCallback((afterId: string, newPartialBlocks: Partial<Block>[]) => {
    setDocState(prev => {
      const index = prev.blocks.findIndex(b => b.id === afterId);
      if (index === -1) return prev;

      const fullBlocks: Block[] = newPartialBlocks.map(b => ({
        id: generateId(),
        type: b.type || BlockType.PARAGRAPH,
        content: b.content || '',
        properties: b.properties || {}
      }));

      const targetBlock = prev.blocks[index];
      const isTargetEmpty = targetBlock.content.trim() === '';
      
      const newBlocksList = [...prev.blocks];

      if (isTargetEmpty && fullBlocks.length > 0) {
          newBlocksList[index] = { ...fullBlocks[0], id: targetBlock.id };
          if (fullBlocks.length > 1) {
             newBlocksList.splice(index + 1, 0, ...fullBlocks.slice(1));
          }
      } else {
          newBlocksList.splice(index + 1, 0, ...fullBlocks);
      }
      return { ...prev, blocks: newBlocksList };
    });
  }, [setDocState]);

  const removeBlock = useCallback((id: string) => {
    setDocState(prev => {
      const index = prev.blocks.findIndex(b => b.id === id);
      if (index === -1) return prev;
      
      if (prev.blocks.length === 1) {
          return { ...prev, blocks: [{ ...prev.blocks[0], content: '', type: BlockType.PARAGRAPH }] };
      }

      const newBlocks = [...prev.blocks];
      newBlocks.splice(index, 1);
      
      setTimeout(() => {
        if (index > 0) {
          handleSelectBlock(prev.blocks[index - 1].id);
        } else if (newBlocks.length > 0) {
          handleSelectBlock(newBlocks[0].id);
        }
      }, 0);

      return { ...prev, blocks: newBlocks };
    });
  }, [setDocState, handleSelectBlock]);

  const reorderBlocks = useCallback((fromIndex: number, toIndex: number) => {
      setDocState(prev => ({
        ...prev,
        blocks: moveItemInArray(prev.blocks, fromIndex, toIndex)
      }));
  }, [setDocState]);

  // --- Shape Actions ---

  const addShape = useCallback((type: 'rectangle' | 'circle') => {
      const newShape: Shape = {
          id: generateId(),
          type,
          x: 100,
          y: 200,
          width: 200,
          height: 200,
          rotation: 0,
          borderRadius: type === 'circle' ? 100 : 0,
          useIndividualBorderRadius: false,
          backgroundColor: '#3b82f6', // Default blue
          opacity: 1,
          locked: false,
          strokeColor: '#ffffff',
          strokeWidth: 0,
          strokeStyle: 'none'
      };
      setDocState(prev => ({ ...prev, shapes: [...prev.shapes, newShape] }));
      handleSelectShape(newShape.id);
  }, [setDocState, handleSelectShape]);

  const updateShape = useCallback((id: string, updates: Partial<Shape>, skipHistory: boolean = false) => {
      setDocState(prev => ({
        ...prev,
        shapes: prev.shapes.map(s => s.id === id ? { ...s, ...updates } : s)
      }), skipHistory);
  }, [setDocState]);

  const removeShape = useCallback((id: string) => {
      setDocState(prev => ({ ...prev, shapes: prev.shapes.filter(s => s.id !== id) }));
      handleSelectShape(null);
  }, [setDocState, handleSelectShape]);

  // --- Insert Text Logic ---
  const insertTextBlock = () => {
    const lastBlock = blocks[blocks.length - 1];
    addBlock(lastBlock.id, BlockType.PARAGRAPH);
  };

  const handleExport = () => {
      alert("Export functionality placeholder");
  };

  // --- Handlers ---

  const handleBackgroundClick = (e: React.MouseEvent) => {
      handleSelectBlock(null);
      handleSelectShape(null);
  };
  
  const handleClearSelection = useCallback(() => {
      handleSelectBlock(null);
      handleSelectShape(null);
  }, [handleSelectBlock, handleSelectShape]);

  const activeBlock = blocks.find(b => b.id === focusedBlockId) || null;
  const activeShape = shapes.find(s => s.id === selectedShapeId) || null;

  // Handle navigation
  const goToLanding = useCallback(() => {
    setCurrentPage('landing');
  }, []);

  const loadTemplate = useCallback((templateId: string) => {
    const template = TEMPLATES[templateId];
    if (template) {
      // Generate new IDs for template blocks to avoid conflicts
      const newBlocks = template.blocks.map(block => ({
        ...block,
        id: generateId()
      }));
      setDocState({ blocks: newBlocks, shapes: [] });
      setDocTitle(template.name === 'Blank Document' ? 'Untitled Document' : template.name);
      setCurrentPage('editor');
    }
  }, [setDocState]);

  // Show landing page if on landing
  if (currentPage === 'landing') {
    return <LandingPage onSelectTemplate={loadTemplate} />;
  }

  return (
    <div className="flex flex-col h-screen w-full bg-macos-bg text-macos-text overflow-hidden font-sans">
      
      {/* --- TOP TOOLBAR --- */}
      <header className="h-14 bg-neutral-800 border-b border-neutral-700 flex items-center justify-between px-4 z-40 shrink-0 select-none relative">
        
        {/* Left: Navigation & Title */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
           <button 
                onClick={goToLanding}
                className="p-2 rounded-md hover:bg-white/10 text-zinc-500 hover:text-white transition-colors"
                title="Go to Home"
            >
                <ChevronLeft size={18} />
           </button>

           <button 
                onClick={() => setShowLeftPanel(!showLeftPanel)}
                className={`p-2 rounded-md transition-all duration-200 group ${showLeftPanel ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                title={showLeftPanel ? "Hide Sidebar" : "Show Sidebar"}
            >
                <PanelLeft size={18} className="opacity-80 group-hover:opacity-100" />
           </button>

           <div className="h-4 w-px bg-white/10 mx-1"></div>
           
           <div className="flex items-center">
               <input 
                  type="text" 
                  value={docTitle} 
                  onChange={(e) => setDocTitle(e.target.value)}
                  className="bg-transparent text-sm font-medium text-zinc-100 placeholder:text-zinc-600 outline-none w-64 focus:bg-white/5 rounded px-1.5 -ml-1.5 py-0.5 transition-colors truncate"
                  placeholder="Untitled Document"
               />
           </div>
        </div>

        {/* Center: Tools (Floating Island) */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-neutral-700 p-1 rounded-lg border border-white/5">
            {/* History */}
            <div className="flex items-center">
                <button 
                    onClick={undo} 
                    disabled={!canUndo}
                    className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                    title="Undo (Cmd+Z)"
                >
                    <Undo2 size={15} />
                </button>
                <button 
                    onClick={redo} 
                    disabled={!canRedo}
                    className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                    title="Redo (Cmd+Shift+Z)"
                >
                    <Redo2 size={15} />
                </button>
            </div>

            <div className="w-px h-4 bg-white/10 mx-0.5"></div>

            {/* Insert Tools */}
            <div className="flex items-center gap-0.5">
                <button onClick={insertTextBlock} className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group" title="Text Block">
                    <Type size={16} />
                </button>
                <button onClick={() => addShape('rectangle')} className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group" title="Rectangle">
                    <Square size={16} />
                </button>
                <button onClick={() => addShape('circle')} className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group" title="Circle">
                    <Circle size={16} />
                </button>
                 <button onClick={() => addBlock(blocks[blocks.length-1].id, BlockType.IMAGE, 'https://picsum.photos/800/400')} className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors group" title="Image">
                    <ImageIcon size={16} />
                </button>
            </div>
        </div>

        {/* Right: View & Actions */}
        <div className="flex items-center gap-3 flex-1 justify-end">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-black/20 p-0.5 rounded-lg border border-white/5">
                <button 
                    onClick={() => setViewMode('screen')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${viewMode === 'screen' ? 'bg-blue-500/30 text-blue-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    Screen
                </button>
                <button 
                    onClick={() => setViewMode('print')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${viewMode === 'print' ? 'bg-blue-500/30 text-blue-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    Print
                </button>
            </div>

            <div className="h-4 w-px bg-white/10"></div>

            <button 
                onClick={() => setShowRightPanel(!showRightPanel)}
                className={`p-2 rounded-md transition-all duration-200 group ${showRightPanel ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
                title={showRightPanel ? "Hide Inspector" : "Show Inspector"}
            >
                <PanelRight size={18} className="opacity-80 group-hover:opacity-100" />
            </button>
            
            <button 
              onClick={handleExport} 
              className="flex items-center gap-1.5 bg-blue-500/30 text-blue-400 px-3 py-1.5 rounded-md text-xs font-bold hover:opacity-80 transition-colors"
            >
                <Download size={14} strokeWidth={2.5} />
                <span>Export</span>
            </button>
        </div>
      </header>


      {/* --- MAIN BODY --- */}
      <div className="flex-1 flex overflow-hidden" onClick={handleBackgroundClick}>
        
        {/* Left Panel: Layers / Outline */}
        {showLeftPanel && (
           <div className="w-[240px] shrink-0 border-r border-white/5 bg-[#1c1c1e] flex flex-col z-20" onClick={(e) => e.stopPropagation()}>
               <LayersPanel 
                  blocks={blocks}
                  shapes={shapes}
                  focusedBlockId={focusedBlockId}
                  selectedShapeId={selectedShapeId}
                  onSelectBlock={handleSelectBlock}
                  onSelectShape={handleSelectShape}
               />
           </div>
        )}

        {/* Center: Canvas */}
        <main className="flex-1 flex flex-col h-full relative z-0 min-w-0">
          <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth bg-neutral-900">
            <div className="py-12 min-h-screen flex justify-center items-start">
               <Editor 
                  viewMode={viewMode} 
                  settings={docSettings} 
                  blocks={blocks}
                  focusedBlockId={focusedBlockId}
                  setFocusedBlockId={handleSelectBlock}
                  updateBlock={updateBlock}
                  addBlock={addBlock}
                  addBlocks={addBlocks}
                  removeBlock={removeBlock}
                  reorderBlocks={reorderBlocks}
                  shapes={shapes}
                  selectedShapeId={selectedShapeId}
                  onSelectShape={handleSelectShape}
                  onUpdateShape={updateShape}
                  onAddShape={addShape}
               />
            </div>
            <div className="h-32"></div>
          </div>
        </main>

        {/* Right Panel: Inspector / Properties */}
        {showRightPanel && (
           <div className="w-[280px] shrink-0 border-l border-white/5 bg-[#1c1c1e] flex flex-col z-20" onClick={(e) => e.stopPropagation()}>
              <Sidebar 
                docTitle={docTitle} 
                setDocTitle={setDocTitle} 
                settings={docSettings}
                onSettingsChange={setDocSettings}
                activeBlock={activeBlock}
                onUpdateBlock={(id, content, props, skipHistory) => updateBlock(id, content, props, skipHistory)}
                viewMode={viewMode}
                setViewMode={setViewMode}
                onExport={handleExport}
                activeShape={activeShape}
                onAddShape={addShape}
                onUpdateShape={updateShape}
                onRemoveShape={removeShape}
                onClearSelection={handleClearSelection}
                stats={stats}
              />
           </div>
        )}

      </div>
    </div>
  );
};

export default App;