import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Layout,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  MousePointer2,
  Settings2,
  ChevronDown,
  Lock,
  Unlock,
  Hash,
  Box,
  Trash2,
  Paintbrush,
  FileText,
  BarChart2
} from 'lucide-react';
import { DocumentSettings, Block, BlockType, Shape, DocumentStats } from '../types';

interface SidebarProps {
  docTitle: string;
  setDocTitle: (title: string) => void;
  settings: DocumentSettings;
  onSettingsChange: (settings: DocumentSettings) => void;
  activeBlock: Block | null;
  onUpdateBlock: (id: string, content: string, properties?: any, skipHistory?: boolean) => void;
  viewMode: 'screen' | 'print';
  setViewMode: (mode: 'screen' | 'print') => void;
  onExport: () => void;
  activeShape: Shape | null;
  onAddShape: (type: 'rectangle' | 'circle') => void;
  onUpdateShape: (id: string, updates: Partial<Shape>, skipHistory?: boolean) => void;
  onRemoveShape: (id: string) => void;
  onClearSelection: () => void;
  stats?: DocumentStats;
}

// --- CONSTANTS ---
// (Kept separate for brevity, assuming similar constants as before)

const SectionHeader = ({ icon: Icon, label }: { icon: any, label: string }) => (
  <div className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-macos-text/50 uppercase tracking-wider mt-2 select-none">
    {/* <Icon size={12} /> */}
    <span>{label}</span>
  </div>
);

const ControlRow = ({ label, children, className = "" }: { label: React.ReactNode, children: React.ReactNode, className?: string }) => (
  <div className={`flex items-center justify-between px-4 py-2 transition-colors group select-none ${className}`}>
    <span className="text-xs text-macos-text font-medium group-hover:text-white transition-colors truncate mr-2">{label}</span>
    <div className="flex items-center gap-2">
      {children}
    </div>
  </div>
);

const SegmentedControl = <T extends string>({ options, value, onChange }: { options: { value: T, icon?: any, label?: string }[], value: T, onChange: (val: T) => void }) => (
  <div className="flex p-1 bg-black/40 rounded-lg select-none min-w-[120px] overflow-hidden border border-white/5">
    {options.map((opt) => {
      const isTwoOptions = options.length === 2;
      const showLabel = opt.label && (!opt.icon || isTwoOptions);
      
      return (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 flex items-center justify-center px-2 py-1.5 rounded-md text-xs font-sans transition-all duration-200 ${
            value === opt.value 
              ? 'bg-blue-500/30 text-blue-400 font-medium' 
              : 'text-macos-muted hover:text-white'
          }`}
          title={opt.label}
        >
          {opt.icon && <opt.icon size={14} strokeWidth={2} className={showLabel ? "mr-1.5" : ""} />}
          {showLabel && <span>{opt.label}</span>}
        </button>
      );
    })}
  </div>
);

const Select = ({ value, options, onChange }: { value: string, options: {label: string, value: string}[], onChange: (val: string) => void }) => (
    <div className="relative group w-full">
        <select 
          className="w-full bg-black/40 border border-white/5 rounded-lg px-2 py-1.5 pr-6 text-xs text-white outline-none appearance-none cursor-pointer hover:bg-white/5 transition-colors focus:ring-1 focus:ring-blue-500/50 font-sans"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map(o => <option key={o.value} value={o.value} className="bg-[#1c1c1e] text-white">{o.label}</option>)}
        </select>
        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-macos-muted pointer-events-none group-hover:text-white transition-colors" />
    </div>
);

const ValueInput = ({ 
  value, 
  onChange, 
  min = -Infinity, 
  max = Infinity, 
  step = 1, 
  unit = '',
  label,
  icon: Icon,
  precision = 0,
  options
}: { 
  value: number; 
  onChange: (val: number) => void; 
  min?: number; 
  max?: number; 
  step?: number; 
  unit?: string;
  label?: string;
  icon?: any;
  precision?: number;
  options?: number[];
}) => {
  const safeValue = typeof value === 'number' ? value : 0;
  const [inputValue, setInputValue] = useState(safeValue.toFixed(precision));
  const [isFocused, setIsFocused] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!isFocused) {
      setInputValue(safeValue.toFixed(precision));
    }
  }, [safeValue, isFocused, precision]);

  useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
          if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
              setShowOptions(false);
          }
      };
      if (showOptions) document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showOptions]);

  const commitValue = () => {
      let num = parseFloat(inputValue);
      if (isNaN(num)) {
          setInputValue(safeValue.toFixed(precision));
          return;
      }
      num = Math.max(min, Math.min(max, num));
      const rounded = Number(num.toFixed(precision));
      onChange(rounded);
      setInputValue(rounded.toFixed(precision));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
          e.currentTarget.blur();
      } else if (e.key === 'Escape') {
          setInputValue(safeValue.toFixed(precision));
          e.currentTarget.blur();
          setShowOptions(false);
      } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const current = parseFloat(inputValue);
          if (!isNaN(current)) {
              const next = Math.min(max, current + step);
              const rounded = next.toFixed(precision);
              setInputValue(rounded);
              onChange(Number(rounded));
          }
      } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const current = parseFloat(inputValue);
          if (!isNaN(current)) {
              const next = Math.max(min, current - step);
              const rounded = next.toFixed(precision);
              setInputValue(rounded);
              onChange(Number(rounded));
          }
      }
  };

  const handleBlur = () => {
      setIsFocused(false);
      commitValue();
      setTimeout(() => setShowOptions(false), 150);
  };

  const handleOptionSelect = (opt: number) => {
      onChange(opt);
      setInputValue(opt.toFixed(precision));
      setShowOptions(false);
  };

  return (
    <div className="relative group w-full" ref={containerRef}>
        <div className={`
            flex items-center bg-black/40 border border-white/5 rounded-md h-8 w-full overflow-hidden
            focus-within:ring-1 focus-within:ring-blue-500/50 focus-within:border-blue-500/50
            hover:border-white/20 transition-colors
        `}>
            {(label || Icon) && (
                 <div className="flex items-center gap-1.5 pl-2.5 pr-2 border-r border-white/5 h-full shrink-0 select-none bg-white/[0.02]">
                     {Icon && <Icon size={12} className="text-macos-muted" />}
                     {label && <span className="text-[10px] font-bold text-macos-muted uppercase tracking-wider">{label}</span>}
                 </div>
            )}
            
            <input 
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                className="flex-1 min-w-0 bg-transparent h-full px-2 text-xs text-white outline-none font-sans placeholder:text-gray-600"
            />

            <div className="flex items-center pr-0.5 gap-0.5 shrink-0 h-full">
                {unit && <span className="text-[10px] text-macos-muted select-none mr-1">{unit}</span>}
                
                {options && options.length > 0 && (
                    <button 
                        type="button"
                        onClick={() => setShowOptions(!showOptions)}
                        className={`h-6 w-5 flex items-center justify-center rounded hover:bg-white/10 text-macos-muted hover:text-white transition-colors outline-none focus:bg-white/10 ${showOptions ? 'bg-white/10 text-white' : ''}`}
                        tabIndex={-1}
                    >
                        <ChevronDown size={12} />
                    </button>
                )}
            </div>
        </div>

        {showOptions && options && (
            <div className="absolute top-full right-0 left-0 mt-1 bg-[#1e1e1e] border border-white/10 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto no-scrollbar py-1 animate-in fade-in zoom-in-95 duration-75">
                {options.map((opt) => (
                    <button
                        key={opt}
                        className={`
                            w-full text-left px-3 py-1.5 text-xs hover:bg-blue-500/20 hover:text-blue-100 transition-colors block
                            ${Math.abs(opt - safeValue) < (step/2) ? 'text-blue-400 bg-blue-500/10 font-medium' : 'text-macos-text'}
                        `}
                        onMouseDown={(e) => {
                            e.preventDefault(); 
                            handleOptionSelect(opt);
                        }}
                    >
                        {opt}{unit}
                    </button>
                ))}
            </div>
        )}
    </div>
  );
};

const ColorInput = ({ value, onChange }: { value: string, onChange: (val: string, skipHistory: boolean) => void }) => {
    const [hex, setHex] = useState(value);
    
    useEffect(() => { 
        setHex(value); 
    }, [value]);
    
    const handleChange = (newVal: string) => {
        setHex(newVal);
        if (/^#([0-9A-F]{3}){1,2}$/i.test(newVal) || /^#([0-9A-F]{4}){1,2}$/i.test(newVal)) {
            onChange(newVal, true);
        }
    };

    const handleCommit = () => {
        if (/^#([0-9A-F]{3}){1,2}$/i.test(hex) || /^#([0-9A-F]{4}){1,2}$/i.test(hex)) {
            onChange(hex, false);
        }
    };
    
    return (
        <div className="flex items-center gap-2 w-full">
            <div className="relative w-8 h-8 rounded-md overflow-hidden border border-white/10 shrink-0">
                <input 
                    type="color" 
                    value={value.startsWith('linear') || value === 'transparent' ? '#ffffff' : value}
                    onInput={(e) => handleChange(e.currentTarget.value)}
                    onChange={(e) => handleCommit()}
                    className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] cursor-pointer p-0 m-0 opacity-0" 
                />
                <div 
                    className="w-full h-full pointer-events-none" 
                    style={{ background: value === 'transparent' ? 'repeating-linear-gradient(45deg, #ccc 0, #ccc 2px, #fff 0, #fff 4px)' : value }} 
                />
            </div>
            <div className="flex-1 bg-black/40 border border-white/5 rounded-md flex items-center px-2 h-8 focus-within:border-blue-500/50 transition-all">
                <Hash size={12} className="text-macos-muted mr-1" />
                <input 
                    type="text" 
                    value={hex.replace('#', '')}
                    onChange={(e) => handleChange('#' + e.target.value)}
                    onBlur={handleCommit}
                    className="w-full bg-transparent text-xs text-white outline-none uppercase font-sans"
                    spellCheck={false}
                />
            </div>
        </div>
    );
};

export const Sidebar: React.FC<SidebarProps> = ({ 
    docTitle, 
    setDocTitle, 
    settings, 
    onSettingsChange, 
    activeBlock, 
    onUpdateBlock, 
    viewMode,
    setViewMode, 
    onExport,
    activeShape,
    onAddShape,
    onUpdateShape,
    onRemoveShape,
    onClearSelection,
    stats = { words: 0, chars: 0 }
}) => {
  const [activeTab, setActiveTab] = useState<'format' | 'document'>('format');

  useEffect(() => {
    if (activeBlock || activeShape) {
        setActiveTab('format');
    }
  }, [activeBlock, activeShape]);

  // --- SUB-RENDERERS ---

  const renderShapeProperties = () => {
    if (!activeShape) return null;
    
    const hasStroke = activeShape.strokeStyle && activeShape.strokeStyle !== 'none';

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="px-4 py-2 bg-blue-500/10 border-b border-neutral-700 flex justify-between items-center mb-2">
                 <span className="text-xs font-bold text-blue-400 uppercase tracking-wide">Shape Selected</span>
                 <div className="flex gap-1">
                    <button onClick={() => onUpdateShape(activeShape.id, { locked: !activeShape.locked })} className="p-1 hover:bg-white/10 rounded">
                        {activeShape.locked ? <Lock size={12} className="text-red-400" /> : <Unlock size={12} className="text-macos-muted" />}
                    </button>
                    <button onClick={() => onRemoveShape(activeShape.id)} className="p-1 hover:bg-red-500/20 rounded text-red-400">
                        <Trash2 size={12} />
                    </button>
                 </div>
            </div>

            <SectionHeader icon={Box} label="Style" />
            <div className="px-4 py-2 space-y-4">
                {/* Color */}
                <div>
                     <span className="text-xs text-macos-text mb-2 block">Fill Color</span>
                     <ColorInput value={activeShape.backgroundColor} onChange={(val, skip) => onUpdateShape(activeShape.id, { backgroundColor: val }, skip)} />
                </div>
                
                {/* Border Toggle */}
                <div className="flex items-center justify-between">
                     <span className="text-xs text-macos-text">Border</span>
                     <button 
                        className={`w-8 h-4 rounded-full transition-colors relative ${hasStroke ? 'bg-blue-500' : 'bg-white/10'}`}
                        onClick={() => onUpdateShape(activeShape.id, { strokeStyle: hasStroke ? 'none' : 'solid', strokeWidth: 1, strokeColor: '#ffffff' })}
                     >
                         <div className={`absolute top-0.5 bottom-0.5 w-3 rounded-full bg-white transition-all ${hasStroke ? 'left-4.5' : 'left-0.5'}`} />
                     </button>
                </div>

                {hasStroke && (
                    <div className="space-y-2 pl-2 border-l border-white/10">
                        <ColorInput value={activeShape.strokeColor} onChange={(v, skip) => onUpdateShape(activeShape.id, { strokeColor: v }, skip)} />
                        <ValueInput label="Width" value={activeShape.strokeWidth} min={1} max={50} onChange={(v) => onUpdateShape(activeShape.id, { strokeWidth: v })} unit="px" options={[1, 2, 4, 8]} />
                    </div>
                )}
                
                <ControlRow label="Opacity">
                    <ValueInput value={Math.round(activeShape.opacity * 100)} min={0} max={100} onChange={(v) => onUpdateShape(activeShape.id, { opacity: v / 100 })} unit="%" />
                </ControlRow>
                
                <ControlRow label="Radius">
                    <ValueInput value={activeShape.borderRadius} min={0} max={500} onChange={(v) => onUpdateShape(activeShape.id, { borderRadius: v })} unit="px" />
                </ControlRow>
            </div>

            <div className="h-px bg-white/5 mx-4 my-2"></div>

            <SectionHeader icon={Layout} label="Arrange" />
            <div className="px-4 py-2 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                    <ValueInput label="X" value={activeShape.x} onChange={(v) => onUpdateShape(activeShape.id, { x: v })} />
                    <ValueInput label="Y" value={activeShape.y} onChange={(v) => onUpdateShape(activeShape.id, { y: v })} />
                    <ValueInput label="W" value={activeShape.width} min={1} onChange={(v) => onUpdateShape(activeShape.id, { width: v })} />
                    <ValueInput label="H" value={activeShape.height} min={1} onChange={(v) => onUpdateShape(activeShape.id, { height: v })} />
                </div>
                <ControlRow label="Rotation">
                    <ValueInput value={activeShape.rotation} min={-360} max={360} unit="°" onChange={(v) => onUpdateShape(activeShape.id, { rotation: v })} />
                </ControlRow>
            </div>
        </div>
    );
  };

  const renderBlockProperties = () => {
    if (!activeBlock) return null;
    const p = activeBlock.properties || {};

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">

             <SectionHeader icon={Type} label="Font" />
             <div className="space-y-1">
                <ControlRow label="Typeface">
                    <Select 
                        value={p.fontFamily || 'inherit'}
                        options={[
                            { label: 'System Default', value: 'inherit' },
                            { label: 'Sans Serif', value: 'sans-serif' },
                            { label: 'Serif', value: 'serif' },
                            { label: 'Monospaced', value: 'monospace' },
                        ]}
                        onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { fontFamily: val === 'inherit' ? undefined : val })}
                    />
                </ControlRow>

                <div className="grid grid-cols-2 px-4 gap-2 py-1">
                    <Select 
                        value={p.fontWeight || 'normal'}
                        options={[
                            { label: 'Regular', value: 'normal' },
                            { label: 'Medium', value: '500' },
                            { label: 'Bold', value: 'bold' },
                        ]}
                        onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { fontWeight: val })}
                    />
                     <ValueInput 
                        value={p.fontSize || settings.fontSize} 
                        min={10} max={128} 
                        onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { fontSize: val })}
                        unit="px"
                        options={[12, 14, 16, 18, 24, 32, 48]}
                     />
                </div>
                
                <div className="px-4 py-2">
                    <div className="flex justify-between mb-1">
                        <span className="text-xs text-macos-text">Color</span>
                    </div>
                    <ColorInput 
                        value={p.textColor || '#e5e5e5'} 
                        onChange={(val, skip) => onUpdateBlock(activeBlock.id, activeBlock.content, { textColor: val }, skip)} 
                    />
                </div>
             </div>
             
             <ControlRow label="Letter Spacing">
                 <ValueInput 
                    value={p.letterSpacing || settings.letterSpacing || 0}
                    min={-5} max={10} step={0.1} precision={2}
                    onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { letterSpacing: val })}
                    unit="px"
                    options={[0, 0.5, 1, 1.5, 2]}
                 />
             </ControlRow>

             <div className="h-px bg-white/5 mx-4 my-2"></div>

             <SectionHeader icon={Layout} label="Paragraph" />
             <ControlRow label="Alignment">
                 <SegmentedControl 
                    value={p.align || 'left'}
                    options={[
                        { value: 'left', icon: AlignLeft },
                        { value: 'center', icon: AlignCenter },
                        { value: 'right', icon: AlignRight },
                    ]}
                    onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { align: val })}
                 />
             </ControlRow>
             
             <ControlRow label="Line Height">
                 <ValueInput 
                    value={p.lineHeight || settings.lineHeight} 
                    min={1} max={3} step={0.1} precision={1}
                    onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { lineHeight: val })}
                    options={[1.0, 1.2, 1.5, 2.0]}
                 />
             </ControlRow>
             
             <ControlRow label="Spacing After">
                 <ValueInput 
                    value={p.marginBottom || 0}
                    min={0} max={100} step={4}
                    onChange={(val) => onUpdateBlock(activeBlock.id, activeBlock.content, { marginBottom: val })}
                    unit="px"
                    options={[0, 8, 16, 24]}
                 />
             </ControlRow>
        </div>
    );
  };

  const renderEmptyState = () => (
      <div className="flex flex-col items-center justify-center h-64 text-macos-muted px-6 text-center animate-in fade-in duration-500">
          <MousePointer2 size={32} className="mb-4 opacity-50" />
          <p className="text-sm">Select text or an object to format it.</p>
      </div>
  );

  const renderDocumentSettings = () => (
      <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          <SectionHeader icon={Settings2} label="Page Setup" />
          
          <ControlRow label="Size">
              <SegmentedControl 
                value={settings.pageWidth} 
                options={[
                    { value: '640px', label: 'Narrow' }, 
                    { value: '816px', label: 'Standard' }, 
                    { value: '100%', label: 'Full' }
                ]} 
                onChange={(v) => onSettingsChange({ ...settings, pageWidth: v })} 
              />
          </ControlRow>
          
          <ControlRow label="Margins">
              <ValueInput 
                value={settings.pageInset} min={0} max={400} step={8} 
                onChange={(v) => onSettingsChange({ ...settings, pageInset: v })} 
                unit="px" 
                options={[48, 64, 96, 128]} 
              />
          </ControlRow>

          <div className="h-px bg-white/5 mx-4 my-2"></div>

          <SectionHeader icon={Type} label="Default Text" />
          <ControlRow label="Font">
              <SegmentedControl 
                value={settings.fontFamily} 
                options={[
                    { value: 'sans', label: 'Sans' }, 
                    { value: 'serif', label: 'Serif' }, 
                    { value: 'mono', label: 'Mono' }
                ]} 
                onChange={(v) => onSettingsChange({ ...settings, fontFamily: v })} 
              />
          </ControlRow>
          <ControlRow label="Base Size">
              <ValueInput 
                value={settings.fontSize} min={10} max={32} 
                onChange={(v) => onSettingsChange({ ...settings, fontSize: v })} 
                unit="px" 
                options={[14, 16, 18, 20]} 
              />
          </ControlRow>
          <ControlRow label="Base Spacing">
              <ValueInput 
                value={settings.letterSpacing || 0} min={-2} max={10} step={0.1} precision={2}
                onChange={(v) => onSettingsChange({ ...settings, letterSpacing: v })} 
                unit="px" 
                options={[0, 0.5, 1]} 
              />
          </ControlRow>

          <div className="h-px bg-white/5 mx-4 my-2"></div>

          <SectionHeader icon={BarChart2} label="Statistics" />
          <div className="px-4 py-3 grid grid-cols-2 gap-3">
              <div className="bg-white/5 rounded-lg p-2 text-center">
                  <span className="block text-xl font-bold text-white">{stats.words}</span>
                  <span className="text-[10px] text-macos-muted uppercase tracking-wider">Words</span>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-center">
                  <span className="block text-xl font-bold text-white">{stats.chars}</span>
                  <span className="text-[10px] text-macos-muted uppercase tracking-wider">Chars</span>
              </div>
          </div>
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-neutral-800 text-macos-text select-none">
        
        {/* TABS HEADER */}
        <div className="flex items-center p-1 bg-neutral-900 rounded-b-lg">
            <button 
                onClick={() => setActiveTab('format')}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === 'format' ? 'bg-blue-500/30 text-blue-400 shadow-sm' : 'text-macos-muted hover:text-white'}`}
            >
                <Paintbrush size={14} /> Format
            </button>
            <button 
                onClick={() => setActiveTab('document')}
                className={`flex-1 flex items-center justify-center gap-2 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === 'document' ? 'bg-blue-500/30 text-blue-400 shadow-sm' : 'text-macos-muted hover:text-white'}`}
            >
                <FileText size={14} /> Document
            </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar py-2">
            {activeTab === 'format' ? (
                activeShape ? renderShapeProperties() : 
                activeBlock ? renderBlockProperties() : 
                renderEmptyState()
            ) : (
                renderDocumentSettings()
            )}
        </div>
    </div>
  );
};