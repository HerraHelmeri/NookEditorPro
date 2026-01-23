import React from 'react';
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
  Image as ImageIcon, 
  MessageSquare, 
  Square, 
  Circle,
  Lock,
  Layers
} from 'lucide-react';
import { Block, BlockType, Shape } from '../types';

interface LayersPanelProps {
  blocks: Block[];
  shapes: Shape[];
  focusedBlockId: string | null;
  selectedShapeId: string | null;
  onSelectBlock: (id: string) => void;
  onSelectShape: (id: string) => void;
}

const BlockIcon = ({ type }: { type: BlockType }) => {
  switch (type) {
    case BlockType.HEADING_1: return <Heading1 size={12} />;
    case BlockType.HEADING_2: return <Heading2 size={12} />;
    case BlockType.HEADING_3: return <Heading3 size={12} />;
    case BlockType.BULLET_LIST: return <List size={12} />;
    case BlockType.NUMBERED_LIST: return <ListOrdered size={12} />;
    case BlockType.TODO: return <CheckSquare size={12} />;
    case BlockType.QUOTE: return <Quote size={12} />;
    case BlockType.CODE: return <Code size={12} />;
    case BlockType.DIVIDER: return <Minus size={12} />;
    case BlockType.IMAGE: return <ImageIcon size={12} />;
    case BlockType.CALLOUT: return <MessageSquare size={12} />;
    default: return <Type size={12} />;
  }
};

export const LayersPanel: React.FC<LayersPanelProps> = ({
  blocks,
  shapes,
  focusedBlockId,
  selectedShapeId,
  onSelectBlock,
  onSelectShape
}) => {
  
  const getLabel = (block: Block) => {
    if (block.type === BlockType.DIVIDER) return 'Divider';
    if (block.type === BlockType.IMAGE) return 'Image';
    return block.content.trim() || 'Text Block';
  };

  return (
    <div className="flex flex-col h-full bg-neutral-800 text-neutral-100 select-none">
      <div className="px-3 py-2 text-[10px] font-bold text-macos-muted uppercase tracking-wider flex items-center gap-2 border-b border-neutral-700">
          <Layers size={12} /> Navigator
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar py-2 px-2 space-y-4">
        
        {/* SHAPES (Background) */}
        {shapes.length > 0 && (
            <div>
                <div className="text-[10px] font-semibold text-macos-muted/50 uppercase mb-1 px-2">Shapes</div>
                <div className="flex flex-col gap-0.5">
                    {shapes.map((shape, index) => {
                        const isSelected = selectedShapeId === shape.id;
                        return (
                        <div
                            key={shape.id}
                            onClick={() => onSelectShape(shape.id)}
                            className={`
                            flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors text-xs
                            ${isSelected 
                                ? 'bg-indigo-500/20 text-indigo-100' 
                                : 'text-macos-text hover:bg-white/5'
                            }
                            `}
                        >
                            <div className={`opacity-70 ${isSelected ? 'text-indigo-400' : 'text-macos-muted'}`}>
                                {shape.type === 'circle' ? <Circle size={12} /> : <Square size={12} />}
                            </div>
                            <span className="truncate flex-1">
                                {shape.type.charAt(0).toUpperCase() + shape.type.slice(1)} {index + 1}
                            </span>
                            {shape.locked && <Lock size={10} className="text-macos-muted" />}
                        </div>
                        );
                    })}
                </div>
            </div>
        )}

        {/* BLOCKS (Content) */}
        <div>
            <div className="text-[10px] font-semibold text-macos-muted/50 uppercase mb-1 px-2">Content</div>
            <div className="flex flex-col gap-0.5">
            {blocks.map(block => {
                const isSelected = focusedBlockId === block.id;
                // Don't clutter list with empty paragraphs unless selected
                if (block.type === 'paragraph' && !block.content.trim() && !isSelected) return null;

                return (
                <div
                    key={block.id}
                    onClick={() => onSelectBlock(block.id)}
                    className={`
                    flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors text-xs
                    ${isSelected 
                        ? 'bg-blue-500/20 text-blue-100' 
                        : 'text-macos-text hover:bg-white/5'
                    }
                    `}
                >
                    <div className={`opacity-70 ${isSelected ? 'text-blue-400' : 'text-macos-muted'}`}>
                        <BlockIcon type={block.type} />
                    </div>
                    <span className="truncate flex-1 opacity-90">{getLabel(block)}</span>
                </div>
                );
            })}
            </div>
        </div>
      </div>
    </div>
  );
};