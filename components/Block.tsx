import React, { useRef, useEffect, useLayoutEffect, useState, memo } from 'react';
import { Block, BlockType } from '../types';
import { GripVertical, X, Check, Copy, Image, Trash2, Plus, Copy as DuplicateIcon, Link as LinkIcon, Upload } from 'lucide-react';
import { FloatingToolbar } from './FloatingToolbar';
import { parseClipboardToBlocks } from '../utils';

interface BlockProps {
  block: Block;
  isFocused: boolean;
  updateBlock: (id: string, content: string, properties?: any) => void;
  addBlock: (afterId: string, type: BlockType, content?: string) => void;
  addBlocks: (afterId: string, blocks: Partial<Block>[]) => void;
  removeBlock: (id: string) => void;
  onFocus: (id: string) => void;
  onKeyDown: (e: React.KeyboardEvent, id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (e: React.DragEvent, id: string) => void;
  onOpenMenu: (id: string, anchorEl: HTMLElement) => void;
  viewMode?: 'screen' | 'print';
  indexInList?: number;
}

const BlockComponentInternal: React.FC<BlockProps> = ({
  block,
  isFocused,
  updateBlock,
  addBlock,
  addBlocks,
  removeBlock,
  onFocus,
  onKeyDown,
  onDragStart,
  onDragOver,
  onDrop,
  onOpenMenu,
  viewMode = 'screen',
  indexInList = 1
}) => {
  const contentRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const plusButtonRef = useRef<HTMLDivElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imageMode, setImageMode] = useState<'view' | 'edit'>('view');

  const isPrint = viewMode === 'print';
  const textColor = isPrint ? 'text-black' : 'text-macos-text';
  const mutedColor = isPrint ? 'text-gray-500' : 'text-macos-muted';
  const borderColor = isPrint ? 'border-gray-300' : 'border-macos-border';

  useEffect(() => {
    if (isFocused && contentRef.current) {
      if (document.activeElement !== contentRef.current) {
        contentRef.current.focus();
      }
    }
    if (!isFocused) {
      setShowToolbar(false);
      setImageMode('view');
    }
  }, [isFocused]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuOpen && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
      if (showToolbar && toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setShowToolbar(false);
      }
    };
    if (menuOpen || showToolbar) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen, showToolbar]);

  // Content Stability Logic
  useLayoutEffect(() => {
    if (!contentRef.current) return;
    
    const isActive = document.activeElement === contentRef.current;
    
    if (contentRef.current.innerHTML !== block.content) {
        if (!isActive) {
            contentRef.current.innerHTML = block.content;
        } else if (block.content !== contentRef.current.innerHTML) {
             // Force update for external changes (undo/redo)
             contentRef.current.innerHTML = block.content;
             
             const range = document.createRange();
             const sel = window.getSelection();
             if (sel && contentRef.current.childNodes.length > 0) {
                 range.selectNodeContents(contentRef.current);
                 range.collapse(false);
                 sel.removeAllRanges();
                 sel.addRange(range);
             }
        }
    }
  }, [block.content, block.type]);

  const handleInput = (e: React.SyntheticEvent<HTMLElement>) => {
    const newContent = e.currentTarget.innerHTML;
    if (newContent !== block.content) {
        updateBlock(block.id, newContent);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    const parsedBlocks = parseClipboardToBlocks(html, text);
    if (parsedBlocks.length > 0) {
        addBlocks(block.id, parsedBlocks);
    }
  };

  const executeCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentRef.current?.focus();
  };

  const handleFormatToggle = (format: string, value?: string) => {
    executeCommand(format, value);
  };

  const handleTypeChange = (newType: BlockType) => {
    updateBlock(block.id, block.content, { type: newType });
  };

  const handleAlignChange = (align: 'left' | 'center' | 'right') => {
    updateBlock(block.id, block.content, { align });
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isFocused) onFocus(block.id);
    setShowToolbar(true);
  };

  const getHandlePosition = () => {
    switch (block.type) {
      case BlockType.HEADING_1: return 'top-7';
      case BlockType.HEADING_2: return 'top-5';
      case BlockType.HEADING_3: return 'top-3.5';
      case BlockType.CODE: return 'top-4';
      case BlockType.IMAGE: return 'top-1/2 -translate-y-1/2'; 
      case BlockType.DIVIDER: return 'top-1/2 -translate-y-1/2';
      case BlockType.CALLOUT: return 'top-1/2 -translate-y-1/2';
      default: return 'top-1.5';
    }
  };

  const getAlignmentClass = () => {
      const align = block.properties?.align || 'left';
      if (align === 'center') return 'justify-center';
      if (align === 'right') return 'justify-end';
      return 'justify-start';
  };

  const wrapperStyle: React.CSSProperties = {
      marginTop: block.properties?.marginTop ? `${block.properties.marginTop}px` : undefined,
      marginBottom: block.properties?.marginBottom ? `${block.properties.marginBottom}px` : undefined,
  };

  const contentStyle: React.CSSProperties = {
      fontSize: block.properties?.fontSize ? `${block.properties.fontSize}px` : undefined,
      fontFamily: block.properties?.fontFamily,
      fontWeight: block.properties?.fontWeight,
      lineHeight: block.properties?.lineHeight,
      color: block.properties?.textColor,
      backgroundColor: block.properties?.backgroundColor ? block.properties.backgroundColor : undefined,
      textAlign: block.properties?.align,
      letterSpacing: block.properties?.letterSpacing !== undefined ? `${block.properties.letterSpacing}px` : undefined,
  };

  const renderContent = () => {
    const placeholderClass = isPrint ? 'empty:before:text-gray-400' : 'empty:before:text-macos-muted/50';
    const baseClasses = `outline-none min-h-[1.5em] min-w-[20px] max-w-full w-fit pointer-events-auto empty:before:content-[attr(data-placeholder)] ${placeholderClass} selection:bg-macos-accent/30`;
    
    const commonProps = {
        ref: contentRef as any,
        contentEditable: true,
        className: baseClasses,
        style: contentStyle,
        onInput: handleInput,
        onBlur: handleInput,
        onFocus: () => onFocus(block.id),
        onClick: (e: React.MouseEvent) => { e.stopPropagation(); onFocus(block.id); },
        onKeyDown: (e: React.KeyboardEvent) => onKeyDown(e, block.id),
        onPaste: handlePaste,
        suppressContentEditableWarning: true
    };
    
    const standardClasses = `${block.properties?.textColor ? '' : textColor}`;

    switch (block.type) {
      case BlockType.HEADING_1:
        return <h1 {...commonProps} className={`text-4xl font-bold mb-2 mt-4 tracking-tight ${standardClasses} ${commonProps.className}`} data-placeholder="Heading 1" />;
      case BlockType.HEADING_2:
        return <h2 {...commonProps} className={`text-3xl font-semibold mb-2 mt-3 tracking-tight ${standardClasses} ${commonProps.className}`} data-placeholder="Heading 2" />;
      case BlockType.HEADING_3:
        return <h3 {...commonProps} className={`text-2xl font-semibold mb-1 mt-2 tracking-tight ${standardClasses} ${commonProps.className}`} data-placeholder="Heading 3" />;
      case BlockType.BULLET_LIST:
        return (
            <div className={`flex items-start pointer-events-auto w-fit max-w-full`}>
                <span className={`mr-2 text-xl leading-snug select-none shrink-0 ${standardClasses}`} style={{ color: contentStyle.color }}>•</span>
                <p {...commonProps} className={`flex-1 text-lg leading-relaxed ${standardClasses} ${commonProps.className}`} data-placeholder="List item" />
            </div>
        );
      case BlockType.NUMBERED_LIST:
        return (
            <div className={`flex items-start pointer-events-auto w-fit max-w-full`}>
                <span className={`mr-2 text-lg leading-relaxed font-mono select-none shrink-0 min-w-[1.5em] text-right ${mutedColor}`} style={{ color: contentStyle.color ? undefined : undefined }}>{indexInList}.</span>
                <p {...commonProps} className={`flex-1 text-lg leading-relaxed ${standardClasses} ${commonProps.className}`} data-placeholder="List item" />
            </div>
        );
      case BlockType.TODO:
         return (
             <div className={`flex items-start gap-3 pointer-events-auto w-fit max-w-full`}>
                 <div 
                    contentEditable={false}
                    className={`mt-1.5 w-4 h-4 border rounded cursor-pointer transition-colors flex items-center justify-center shrink-0 ${block.properties?.checked ? 'bg-macos-accent border-macos-accent' : `${borderColor} hover:border-gray-500`}`}
                    onClick={() => updateBlock(block.id, block.content, { checked: !block.properties?.checked })}
                 >
                    {block.properties?.checked && <Check size={10} className="text-white" />}
                 </div>
                 <p {...commonProps} className={`flex-1 text-lg leading-relaxed ${standardClasses} ${commonProps.className} ${block.properties?.checked ? 'line-through decoration-gray-400 text-gray-400' : ''}`} data-placeholder="To-do" />
             </div>
         );
      case BlockType.QUOTE:
        return (
            <div className="flex gap-4 pl-2 pointer-events-auto max-w-full w-fit">
                <div className={`w-1 rounded-full shrink-0 ${isPrint ? 'bg-black' : 'bg-macos-text'}`} style={{ backgroundColor: contentStyle.color }}></div>
                <blockquote {...commonProps} className={`text-xl italic ${standardClasses} ${isPrint ? 'text-black' : 'text-macos-text/90'} ${commonProps.className}`} data-placeholder="Quote" />
            </div>
        );
       case BlockType.CODE:
        return (
            <div className={`${isPrint ? 'bg-gray-100 border-gray-300' : 'bg-macos-surface/50 border-macos-border/30'} p-4 rounded-md font-mono text-sm border relative group pointer-events-auto w-full`} style={wrapperStyle}>
                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 flex gap-2" contentEditable={false}>
                    <button className="text-xs bg-black/50 px-2 py-1 rounded text-macos-muted hover:text-white" onClick={() => navigator.clipboard.writeText(block.content)}>Copy</button>
                </div>
                <pre {...commonProps} className={`outline-none whitespace-pre-wrap ${commonProps.className} text-macos-accent w-full`} style={{...contentStyle, fontFamily: 'monospace'}} data-placeholder="// Write code here..." />
            </div>
        );
       case BlockType.DIVIDER:
           return <hr className={`border-t my-4 cursor-default ${borderColor} w-full pointer-events-auto`} onClick={(e) => { e.stopPropagation(); onFocus(block.id); }} />;
       
       case BlockType.IMAGE:
           const hasContent = block.content && block.content.trim() !== '';
           
           if (!hasContent) {
               return (
                <div 
                    className={`w-full p-4 rounded-lg border border-dashed ${isPrint ? 'border-gray-300 bg-gray-50' : 'border-white/10 bg-white/5'} flex flex-col items-center justify-center gap-4 transition-colors pointer-events-auto`}
                    onClick={(e) => { e.stopPropagation(); onFocus(block.id); }}
                >
                    <div className="flex items-center gap-4">
                        <button 
                            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-500/20 text-neutral-100 hover:bg-indigo-500/30 transition-colors text-sm font-medium"
                            onClick={(e) => { e.stopPropagation(); setImageMode('edit'); setTimeout(() => urlInputRef.current?.focus(), 50); }}
                        >
                            <LinkIcon size={14} /> Embed Link
                        </button>
                        <span className="text-xs text-macos-muted">or</span>
                        <button 
                            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 text-macos-text hover:bg-white/20 transition-colors text-sm font-medium"
                            onClick={(e) => { e.stopPropagation(); alert("Upload simulated."); updateBlock(block.id, "https://picsum.photos/800/400"); }}
                        >
                            <Upload size={14} /> Upload
                        </button>
                    </div>
                    
                    {imageMode === 'edit' && (
                        <div className="flex items-center gap-2 w-full max-w-sm animate-in fade-in slide-in-from-top-2 duration-200">
                            <input 
                                ref={urlInputRef}
                                type="text" 
                                placeholder="Paste image URL..."
                                className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-sm text-white outline-none focus:border-blue-500/50"
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter') {
                                        updateBlock(block.id, e.currentTarget.value);
                                        setImageMode('view');
                                    }
                                }}
                                onBlur={(e) => {
                                    if(e.target.value) updateBlock(block.id, e.target.value);
                                }}
                            />
                        </div>
                    )}
                </div>
               );
           }

           return (
               <div className={`my-4 rounded-lg overflow-hidden border ${borderColor} ${isPrint ? 'bg-gray-50' : 'bg-macos-surface'} relative group w-full pointer-events-auto`} style={wrapperStyle}>
                    <img 
                        src={block.content} 
                        alt="Block" 
                        className="w-full h-auto object-cover max-h-[600px]" 
                        onClick={(e) => { e.stopPropagation(); onFocus(block.id); }} 
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x400?text=Image+Load+Error'; }}
                    />
                   <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 bg-black/50 backdrop-blur-md rounded text-white hover:bg-black/70 transition-all" onClick={() => updateBlock(block.id, "")}>
                            <X size={14} />
                        </button>
                   </div>
                   <input 
                      type="text" 
                      placeholder="Write a caption..." 
                      className={`w-full bg-transparent text-center text-xs py-2 outline-none ${isPrint ? 'text-gray-500' : 'text-macos-muted placeholder:text-macos-muted/30'}`}
                      defaultValue={block.properties?.caption || ''}
                      onChange={(e) => updateBlock(block.id, block.content, { caption: e.target.value })}
                   />
               </div>
           );

       case BlockType.CALLOUT:
           return (
               <div className={`p-4 rounded-md flex gap-3 my-2 ${isPrint ? 'bg-gray-100 border-gray-300' : 'bg-macos-surface/30 border-macos-border/30'} border w-full pointer-events-auto`} style={wrapperStyle}>
                   <span className="text-xl select-none">💡</span>
                   <p {...commonProps} className={`flex-1 font-medium ${standardClasses} ${commonProps.className}`} data-placeholder="Callout text" />
               </div>
           );
      default:
        return <p {...commonProps} className={`text-lg leading-relaxed ${standardClasses} ${isPrint ? 'text-black' : 'text-macos-text/90'} ${commonProps.className}`} data-placeholder="Type '/' for commands" />;
    }
  };

  return (
    <div 
        className={`group/block relative flex items-start -ml-8 pl-8 py-1 pr-2 transition-all duration-200 pointer-events-none ${getAlignmentClass()}`}
        style={wrapperStyle}
        data-block-id={block.id}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onContextMenu={handleContextMenu}
        draggable={true}
        onDragStart={(e) => onDragStart(e, block.id)}
        onDragOver={(e) => onDragOver(e, block.id)}
        onDrop={(e) => onDrop(e, block.id)}
    >
      {showToolbar && (
          <div ref={toolbarRef} className="pointer-events-auto">
            <FloatingToolbar 
                blockType={block.type}
                blockContent={block.content}
                onContentUpdate={(newContent) => updateBlock(block.id, newContent)}
                currentAlign={block.properties?.align}
                onToggleFormat={handleFormatToggle}
                onTypeChange={handleTypeChange}
                onAlignChange={handleAlignChange}
                onDelete={() => removeBlock(block.id)}
            />
          </div>
      )}

      <div 
        className={`absolute left-0 w-6 flex flex-col items-center justify-start gap-0.5 transition-opacity duration-200 ${getHandlePosition()} ${isHovered || menuOpen ? 'opacity-100' : 'opacity-0'} z-20 pointer-events-auto`}
        contentEditable={false}
      >
        <div className="relative" ref={menuRef}>
            <div 
                className={`cursor-grab rounded p-0.5 hover:text-macos-text ${isPrint ? 'hover:bg-gray-200 text-gray-400' : 'hover:bg-macos-surface text-macos-muted'}`}
                title="Drag to move, Click for options"
                onClick={(e) => { 
                  e.stopPropagation(); 
                  setMenuOpen(!menuOpen);
                  onFocus(block.id);
                }}
            >
                <GripVertical size={14} />
            </div>
            {menuOpen && (
                <div className="absolute right-full top-0 mr-2 w-40 bg-[#1e1e1e] border border-white/5 shadow-lg rounded-lg z-30 py-1 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                    <button className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-xs text-macos-text text-left transition-colors" onClick={() => { addBlock(block.id, BlockType.PARAGRAPH); setMenuOpen(false); }}>
                        <Plus size={14} /> Add Below
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-xs text-macos-text text-left transition-colors" onClick={() => { addBlock(block.id, block.type); setMenuOpen(false); }}>
                        <DuplicateIcon size={14} /> Duplicate
                    </button>
                    <div className="h-px bg-white/10 my-1"></div>
                    <button className="flex items-center gap-2 px-3 py-2 hover:bg-red-500/20 text-xs text-red-400 hover:text-red-300 text-left transition-colors" onClick={() => removeBlock(block.id)}>
                        <Trash2 size={14} /> Delete
                    </button>
                </div>
            )}
        </div>
        <div 
            ref={plusButtonRef}
            className={`cursor-pointer rounded p-0.5 hover:text-macos-text ${isPrint ? 'hover:bg-gray-200 text-gray-400' : 'hover:bg-macos-surface text-macos-muted'}`}
            title="Click to add block"
            onClick={(e) => {
                e.stopPropagation();
                if (plusButtonRef.current) {
                  onOpenMenu(block.id, plusButtonRef.current);
                }
            }}
        >
            <Plus size={14} />
        </div>
      </div>

      <div className="flex-1 min-w-0 flex">
        {renderContent()}
      </div>
    </div>
  );
};

// Optimization: Comparison function to prevent re-renders when other blocks update
const areEqual = (prev: BlockProps, next: BlockProps) => {
  return (
    prev.block === next.block &&
    prev.isFocused === next.isFocused &&
    prev.viewMode === next.viewMode &&
    prev.indexInList === next.indexInList
  );
};

export const BlockComponent = memo(BlockComponentInternal, areEqual);