import React, { useState } from 'react';
import { 
  Bold, 
  Italic, 
  Underline,
  Strikethrough,
  Link as LinkIcon, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Heading1, 
  Heading2, 
  Type, 
  List, 
  CheckSquare,
  Trash2,
  Highlighter,
  Palette,
  ChevronDown,
  Sparkles,
  Loader2,
  Wand2
} from 'lucide-react';
import { BlockType } from '../types';
import { enhanceText, generateContinuation } from '../services/geminiService';

interface FloatingToolbarProps {
  blockType: BlockType;
  blockContent: string;
  onContentUpdate: (content: string) => void;
  onToggleFormat: (format: string, value?: string) => void;
  onTypeChange: (type: BlockType) => void;
  onAlignChange: (align: 'left' | 'center' | 'right') => void;
  onDelete: () => void;
  currentAlign?: 'left' | 'center' | 'right';
}

const COLORS = [
  { label: 'Default', value: 'inherit', bg: 'transparent', ring: 'gray-500' },
  { label: 'Gray', value: '#9ca3af', bg: '#374151', ring: 'gray-400' },
  { label: 'Red', value: '#f87171', bg: '#7f1d1d', ring: 'red-400' },
  { label: 'Orange', value: '#fb923c', bg: '#7c2d12', ring: 'orange-400' },
  { label: 'Yellow', value: '#facc15', bg: '#713f12', ring: 'yellow-400' },
  { label: 'Green', value: '#4ade80', bg: '#14532d', ring: 'green-400' },
  { label: 'Blue', value: '#60a5fa', bg: '#1e3a8a', ring: 'indigo-400' },
  { label: 'Purple', value: '#c084fc', bg: '#581c87', ring: 'purple-400' },
  { label: 'Pink', value: '#f472b6', bg: '#831843', ring: 'pink-400' },
];

const AI_OPTIONS = [
  { label: 'Improve Writing', prompt: 'Improve the writing quality, grammar, and flow.' },
  { label: 'Fix Grammar', prompt: 'Fix any spelling or grammar mistakes.' },
  { label: 'Make Shorter', prompt: 'Condense this text to be more concise.' },
  { label: 'Make Professional', prompt: 'Rewrite this to sound more professional and corporate.' },
  { label: 'Make Friendly', prompt: 'Rewrite this to sound more friendly and approachable.' },
];

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  blockType,
  blockContent,
  onContentUpdate,
  onToggleFormat,
  onTypeChange,
  onAlignChange,
  onDelete,
  currentAlign = 'left'
}) => {
  const [activeMenu, setActiveMenu] = useState<'none' | 'color' | 'bg' | 'ai'>('none');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const preventFocusLoss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAiAction = async (prompt: string, type: 'rewrite' | 'continue') => {
    if (!blockContent) return;
    
    setIsAiLoading(true);
    setActiveMenu('none'); // Close menu immediately
    
    try {
      if (type === 'rewrite') {
        const result = await enhanceText(blockContent, prompt);
        if (result) onContentUpdate(result);
      } else if (type === 'continue') {
        const continuation = await generateContinuation(blockContent);
        if (continuation) onContentUpdate(blockContent + ' ' + continuation);
      }
    } catch (error) {
      console.error("AI Action Failed", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const IconButton = ({ 
    icon: Icon, 
    onClick, 
    isActive = false,
    label,
    className = "",
    showChevron = false,
    isLoading = false
  }: { icon: any, onClick: () => void, isActive?: boolean, label?: string, className?: string, showChevron?: boolean, isLoading?: boolean }) => (
    <button
      onMouseDown={preventFocusLoss}
      onClick={onClick}
      disabled={isLoading}
      className={`relative group flex items-center justify-center gap-1 min-w-[32px] h-8 px-1.5 rounded-lg transition-all duration-200 ${
        isActive 
          ? 'bg-indigo-500/30 text-neutral-100' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      } ${className}`}
      title={label}
    >
      {isLoading ? (
        <Loader2 size={16} className="animate-spin text-neutral-100" />
      ) : (
        <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
      )}
      {showChevron && !isLoading && <ChevronDown size={10} strokeWidth={3} className="opacity-50" />}
      
      {/* Tooltip */}
      {label && !activeMenu && (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black border border-white/10 text-[10px] text-white rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-lg">
            {label}
        </span>
      )}
    </button>
  );

  const handleLink = () => {
    const url = prompt('Enter link URL:');
    if (url) {
      onToggleFormat('createLink', url);
    }
  };

  const toggleMenu = (menu: 'color' | 'bg' | 'ai') => {
    setActiveMenu(activeMenu === menu ? 'none' : menu);
  };

  const Divider = () => <div className="w-px h-4 bg-white/10 mx-1.5" />;

  return (
    <div 
      className="absolute -top-14 left-0 z-50 flex flex-col items-start gap-2"
      onMouseDown={preventFocusLoss}
    >
      <div className="flex items-center p-1 bg-neutral-800 border border-white/5 rounded-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
        
        {/* Section: AI */}
        {blockType === BlockType.PARAGRAPH && (
          <>
            <div className="flex items-center gap-0.5 px-0.5">
              <IconButton 
                icon={Sparkles} 
                onClick={() => toggleMenu('ai')} 
                label="Ask AI" 
                isActive={activeMenu === 'ai'}
                isLoading={isAiLoading}
                className="text-purple-400 hover:text-purple-300"
              />
            </div>
            <Divider />
          </>
        )}

        {/* Section: Block Type */}
        <div className="flex items-center gap-0.5 px-0.5">
            <IconButton 
            icon={Type} 
            isActive={blockType === BlockType.PARAGRAPH} 
            onClick={() => onTypeChange(BlockType.PARAGRAPH)} 
            label="Text"
            />
            <IconButton 
            icon={Heading1} 
            isActive={blockType === BlockType.HEADING_1} 
            onClick={() => onTypeChange(BlockType.HEADING_1)} 
            label="Heading 1"
            />
            <IconButton 
            icon={Heading2} 
            isActive={blockType === BlockType.HEADING_2} 
            onClick={() => onTypeChange(BlockType.HEADING_2)} 
            label="Heading 2"
            />
            <IconButton 
            icon={List} 
            isActive={blockType === BlockType.BULLET_LIST} 
            onClick={() => onTypeChange(BlockType.BULLET_LIST)} 
            label="Bullet List"
            />
             <IconButton 
            icon={CheckSquare} 
            isActive={blockType === BlockType.TODO} 
            onClick={() => onTypeChange(BlockType.TODO)} 
            label="To-do"
            />
        </div>

        <Divider />

        {/* Section: Align */}
        <div className="flex items-center gap-0.5 px-0.5">
            <IconButton 
            icon={AlignLeft} 
            isActive={currentAlign === 'left'} 
            onClick={() => onAlignChange('left')} 
            label="Align Left"
            />
            <IconButton 
            icon={AlignCenter} 
            isActive={currentAlign === 'center'} 
            onClick={() => onAlignChange('center')} 
            label="Align Center"
            />
            <IconButton 
            icon={AlignRight} 
            isActive={currentAlign === 'right'} 
            onClick={() => onAlignChange('right')} 
            label="Align Right"
            />
        </div>

        <Divider />

        {/* Section: Format */}
        <div className="flex items-center gap-0.5 px-0.5">
            <IconButton icon={Bold} onClick={() => onToggleFormat('bold')} label="Bold" />
            <IconButton icon={Italic} onClick={() => onToggleFormat('italic')} label="Italic" />
            <IconButton icon={Underline} onClick={() => onToggleFormat('underline')} label="Underline" />
            <IconButton icon={Strikethrough} onClick={() => onToggleFormat('strikethrough')} label="Strikethrough" />
            <IconButton icon={LinkIcon} onClick={handleLink} label="Link" />
        </div>
        
        <Divider />

        {/* Section: Colors */}
        <div className="flex items-center gap-0.5 px-0.5">
            <IconButton 
            icon={Palette} 
            onClick={() => toggleMenu('color')} 
            label="Text Color" 
            isActive={activeMenu === 'color'}
            showChevron
            />
            <IconButton 
            icon={Highlighter} 
            onClick={() => toggleMenu('bg')} 
            label="Highlight" 
            isActive={activeMenu === 'bg'}
            showChevron
            />
        </div>

        <Divider />

        {/* Section: Actions */}
        <div className="flex items-center gap-0.5 px-0.5">
            <IconButton 
            icon={Trash2} 
            onClick={onDelete} 
            label="Delete" 
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            />
        </div>
      </div>

      {/* Popover Menus */}
      {activeMenu !== 'none' && (
         <div className="ml-1 bg-[#1e1e1e] border border-white/5 shadow-md rounded-xl p-2 animate-in fade-in zoom-in-95 duration-100 z-50">
             
             {/* AI Menu */}
             {activeMenu === 'ai' && (
               <div className="w-48 flex flex-col gap-1">
                 <div className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider mb-1 px-2">
                     Lumina AI
                 </div>
                 {AI_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleAiAction(opt.prompt, 'rewrite')}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-purple-500/20 text-xs text-macos-text hover:text-white transition-colors text-left"
                    >
                      <Sparkles size={12} className="text-purple-400" />
                      {opt.label}
                    </button>
                 ))}
                 <div className="h-px bg-white/10 my-1"></div>
                 <button
                    onClick={() => handleAiAction('', 'continue')}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-blue-500/20 text-xs text-macos-text hover:text-white transition-colors text-left"
                  >
                    <Wand2 size={12} className="text-neutral-100" />
                    Continue writing
                  </button>
               </div>
             )}

             {/* Color / Highlight Menus */}
             {(activeMenu === 'color' || activeMenu === 'bg') && (
               <>
                <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1 w-64">
                    {activeMenu === 'color' ? 'Text Color' : 'Background Color'}
                </div>
                <div className="grid grid-cols-5 gap-2 w-64">
                    {COLORS.map((c) => (
                    <button
                        key={c.value}
                        className={`w-8 h-8 rounded-full border border-white/5 hover:scale-110 transition-all flex items-center justify-center relative group/color`}
                        style={{ 
                            backgroundColor: activeMenu === 'color' ? c.value : c.bg,
                            color: activeMenu === 'color' ? '#000' : '#fff'
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFormat(activeMenu === 'color' ? 'foreColor' : 'hiliteColor', c.value);
                            setActiveMenu('none');
                        }}
                    >
                        {c.value === 'inherit' && (
                            <div className="w-full h-px bg-red-400 rotate-45 absolute" />
                        )}
                        
                        {/* Hover ring */}
                        <div className={`absolute inset-0 rounded-full border-2 border-transparent group-hover/color:border-white/20`} />
                    </button>
                    ))}
                </div>
               </>
             )}
         </div>
      )}
    </div>
  );
};