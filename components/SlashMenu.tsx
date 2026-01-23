import React, { useEffect, useRef, useState, useMemo, useLayoutEffect } from 'react';
import { 
  Type, 
  Heading1, 
  Heading2, 
  Heading3, 
  List, 
  ListOrdered, 
  CheckSquare, 
  Quote, 
  Code, 
  Minus, 
  Image,
  Search,
  Layout,
  MessageSquare,
  FileText,
  Square,
  Circle
} from 'lucide-react';
import { BlockType, SlashMenuItem } from '../types';

interface SlashMenuProps {
  position: { top: number; left: number } | null;
  onSelect: (type: BlockType) => void;
  onClose: () => void;
  query?: string; 
  mode?: 'inline' | 'popup'; 
}

const MENU_ITEMS: SlashMenuItem[] = [
  { key: 'text', label: 'Text', type: BlockType.PARAGRAPH, icon: <Type size={18} />, description: 'Just start writing with plain text.' },
  { key: 'h1', label: 'Heading 1', type: BlockType.HEADING_1, icon: <Heading1 size={18} />, description: 'Big section heading.' },
  { key: 'h2', label: 'Heading 2', type: BlockType.HEADING_2, icon: <Heading2 size={18} />, description: 'Medium section heading.' },
  { key: 'h3', label: 'Heading 3', type: BlockType.HEADING_3, icon: <Heading3 size={18} />, description: 'Small section heading.' },
  { key: 'bullet', label: 'Bullet List', type: BlockType.BULLET_LIST, icon: <List size={18} />, description: 'Create a simple bulleted list.' },
  { key: 'number', label: 'Numbered List', type: BlockType.NUMBERED_LIST, icon: <ListOrdered size={18} />, description: 'Create a list with numbering.' },
  { key: 'todo', label: 'To-do List', type: BlockType.TODO, icon: <CheckSquare size={18} />, description: 'Track tasks with a to-do list.' },
  { key: 'quote', label: 'Quote', type: BlockType.QUOTE, icon: <Quote size={18} />, description: 'Capture a quote.' },
  { key: 'code', label: 'Code', type: BlockType.CODE, icon: <Code size={18} />, description: 'Capture a code snippet.' },
  { key: 'callout', label: 'Callout', type: BlockType.CALLOUT, icon: <MessageSquare size={18} />, description: 'Make writing stand out.' },
  { key: 'divider', label: 'Divider', type: BlockType.DIVIDER, icon: <Minus size={18} />, description: 'Visually divide blocks.' },
  { key: 'image', label: 'Image', type: BlockType.IMAGE, icon: <Image size={18} />, description: 'Upload or embed with a link.' },
  { key: 'rectangle', label: 'Rectangle', type: BlockType.SHAPE_RECTANGLE, icon: <Square size={18} />, description: 'Insert a rectangular shape.' },
  { key: 'circle', label: 'Circle', type: BlockType.SHAPE_CIRCLE, icon: <Circle size={18} />, description: 'Insert a circular shape.' },
];

export const SlashMenu: React.FC<SlashMenuProps> = ({ position, onSelect, onClose, query = '', mode = 'inline' }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  // Internal query state that syncs with prop but allows independent typing
  const [internalQuery, setInternalQuery] = useState(query);

  // Layout State
  const [isVisible, setIsVisible] = useState(false);
  const [flipUp, setFlipUp] = useState(false);
  const [calculatedStyle, setCalculatedStyle] = useState<React.CSSProperties>({ opacity: 0 });

  useEffect(() => {
      setInternalQuery(query);
  }, [query]);

  // Filter items
  const filteredItems = useMemo(() => {
    const q = internalQuery.toLowerCase();
    return MENU_ITEMS.filter(item => 
      item.label.toLowerCase().includes(q) || 
      item.key.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  }, [internalQuery]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredItems]);

  // Focus input if popup mode
  useEffect(() => {
    if (mode === 'popup' && inputRef.current) {
        // Small delay to ensure render
        setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [mode]);

  // Intelligent Positioning (prevent jumps)
  useLayoutEffect(() => {
    if (!position || !menuRef.current) return;

    const MENU_HEIGHT = 380; // Approximate max height
    const GAP = 12;
    const MENU_WIDTH = 340;
    
    let style: React.CSSProperties = {
        width: `${MENU_WIDTH}px`,
        opacity: 0, // Start hidden
        position: 'fixed',
    };

    if (mode === 'popup') {
        // Center Spotlight
        style = {
            ...style,
            top: '20%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '400px', // Wider for spotlight
            opacity: 1, // Fade in handled by CSS animation class
        };
        setIsVisible(true);
        setFlipUp(false);
    } else {
        // Inline
        const spaceBelow = window.innerHeight - position.top;
        const shouldFlip = spaceBelow < MENU_HEIGHT;
        
        // Horizontal clamping
        let left = position.left;
        if (left + MENU_WIDTH > window.innerWidth - 20) {
            left = window.innerWidth - MENU_WIDTH - 20;
        }

        style.left = left;

        if (shouldFlip) {
            style.top = 'auto';
            style.bottom = window.innerHeight - position.top + GAP;
            style.transformOrigin = 'bottom left';
            setFlipUp(true);
        } else {
            style.top = position.top + GAP;
            style.transformOrigin = 'top left';
            setFlipUp(false);
        }
        
        // Reveal immediately after calculation
        style.opacity = 1;
        setIsVisible(true);
    }
    
    setCalculatedStyle(style);

  }, [position, mode]);


  // Key Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems.length > 0) {
            onSelect(filteredItems[selectedIndex].type);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, filteredItems, onSelect, onClose]);

  // Scroll to active
  useEffect(() => {
    const listContainer = menuRef.current?.querySelector('.menu-list');
    const el = listContainer?.children[selectedIndex] as HTMLElement;
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!position && mode === 'inline') return null;

  return (
    <div 
      ref={menuRef}
      className={`
        z-50 bg-[#1e1e1e] border border-white/5 shadow-lg rounded-xl flex flex-col overflow-hidden
        transition-opacity duration-100 ease-out
        ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
      `}
      style={calculatedStyle}
    >
      {/* Universal Search Bar */}
      <div className="flex items-center px-3 py-3 border-b border-neutral-700 bg-transparent shrink-0">
          <Search size={16} className="text-macos-muted mr-3 shrink-0" />
          <input 
            ref={inputRef}
            type="text" 
            className="w-full bg-transparent text-sm text-white placeholder:text-gray-500 outline-none font-medium"
            placeholder="Type a command or search..."
            value={internalQuery}
            onChange={(e) => setInternalQuery(e.target.value)}
            // If inline, clicking input should probably keep it valid
            onClick={(e) => e.stopPropagation()}
            autoFocus={mode === 'popup'}
          />
      </div>
      
      {/* Scrollable List */}
      <div className="menu-list overflow-y-auto max-h-[320px] p-2 space-y-1 no-scrollbar">
        {filteredItems.length === 0 ? (
            <div className="px-4 py-8 text-center flex flex-col items-center justify-center opacity-50 select-none">
                <FileText size={24} className="mb-2 text-macos-muted" />
                <span className="text-sm text-macos-muted">No commands found</span>
            </div>
        ) : (
            filteredItems.map((item, index) => (
                <div
                    key={item.key}
                    className={`
                        flex items-center gap-3 px-3 py-2 mx-1 rounded-lg cursor-pointer transition-colors duration-75
                        ${index === selectedIndex ? 'bg-blue-500/30 text-blue-100' : 'hover:bg-white/5 text-macos-text'}
                    `}
                    onClick={() => onSelect(item.type)}
                    onMouseEnter={() => setSelectedIndex(index)}
                >
                    <div className={`
                        w-8 h-8 rounded-md flex items-center justify-center shrink-0
                        ${index === selectedIndex 
                            ? 'bg-blue-500/20 text-blue-400' 
                            : 'bg-white/5 text-macos-muted'
                        }
                    `}>
                        {item.icon}
                    </div>
                    
                    <div className="flex flex-col min-w-0 flex-1">
                        <span className={`text-sm font-semibold leading-tight ${index === selectedIndex ? 'text-blue-50' : 'text-gray-200'}`}>
                            {item.label}
                        </span>
                        <span className={`text-xs truncate leading-tight mt-0.5 ${index === selectedIndex ? 'text-blue-200' : 'text-gray-500'}`}>
                            {item.description}
                        </span>
                    </div>
                </div>
            ))
        )}
      </div>
      
      {/* Footer / Hint */}
      <div className="px-3 py-1.5 bg-black/20 border-t border-white/5 flex justify-between items-center text-[10px] text-macos-muted select-none">
          <span>{filteredItems.length} commands</span>
          <div className="flex gap-2">
            <span className="flex items-center gap-1"><span className="bg-white/10 px-1 rounded">↑↓</span> to navigate</span>
            <span className="flex items-center gap-1"><span className="bg-white/10 px-1 rounded">↵</span> to use</span>
          </div>
      </div>
    </div>
  );
};