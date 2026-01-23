import { Block, BlockType } from './types';

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36).substring(4);
};

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const moveItemInArray = <T,>(array: T[], fromIndex: number, toIndex: number): T[] => {
  const result = Array.from(array);
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
};

// --- Paste Handling Logic ---

// List of tags that should trigger a new block
const BLOCK_TAGS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'hr', 'table', 'div', 'section', 'article', 'aside', 'header', 'footer', 'nav', 'main'];

// List of tags allowed inside a block
const INLINE_TAGS = ['b', 'strong', 'i', 'em', 'u', 's', 'strike', 'code', 'span', 'a', 'br', 'img'];

export const parseClipboardToBlocks = (html: string, plainText: string): Partial<Block>[] => {
  const blocks: Partial<Block>[] = [];
  
  if (!html) {
    // Fallback to plain text splitting if no HTML
    return plainText.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(content => ({
        type: BlockType.PARAGRAPH,
        content
      }));
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const body = doc.body;

  // Helper: Extract valid inline HTML from a node, stripping block containers but keeping their content
  const getInlineHtml = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || '';
    }
    
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tagName = el.tagName.toLowerCase();

      // Handle breaks explicitly
      if (tagName === 'br') return '<br>';
      
      // Handle images as inline (or we could split block, but inline is easier for now)
      if (tagName === 'img') {
          return ''; 
      }

      // If allowed inline tag, preserve it but clean attributes
      if (INLINE_TAGS.includes(tagName)) {
        const cleanEl = document.createElement(tagName);
        // Only allow href for links
        if (tagName === 'a' && el.hasAttribute('href')) {
          cleanEl.setAttribute('href', el.getAttribute('href') || '#');
          cleanEl.setAttribute('target', '_blank');
        }
        // Recurse children
        cleanEl.innerHTML = Array.from(el.childNodes).map(getInlineHtml).join('');
        return cleanEl.outerHTML;
      }

      // If it's a block tag inside an inline context (bad HTML), flatten it
      return Array.from(el.childNodes).map(getInlineHtml).join(' ');
    }

    return '';
  };

  // Helper: Buffer to accumulate inline content before flushing to a block
  let inlineBuffer: Node[] = [];

  const flushBuffer = () => {
    if (inlineBuffer.length === 0) return;
    
    // Convert buffer nodes to HTML string
    // Trim to remove leading/trailing whitespace (often caused by pretty-printed HTML)
    let content = inlineBuffer.map(getInlineHtml).join('').trim();
    
    // Remove leading <br> if any (common in some copy-paste scenarios)
    if (content.startsWith('<br>')) {
        content = content.substring(4).trim();
    }

    if (content) {
      blocks.push({ type: BlockType.PARAGRAPH, content });
    }
    inlineBuffer = [];
  };

  const processNode = (node: Node) => {
    // 1. Handle Text & Inline Nodes -> Buffer
    const isText = node.nodeType === Node.TEXT_NODE;
    const isElement = node.nodeType === Node.ELEMENT_NODE;
    
    if (isText) {
      if (node.textContent?.trim()) inlineBuffer.push(node);
      return;
    }

    if (isElement) {
      const el = node as HTMLElement;
      const tagName = el.tagName.toLowerCase();

      // If it's an inline element, add to buffer
      if (INLINE_TAGS.includes(tagName) && tagName !== 'img') {
        inlineBuffer.push(node);
        return;
      }
      
      // If it's a BR, add to buffer
      if (tagName === 'br') {
          inlineBuffer.push(node);
          return;
      }

      // If we hit a Block Element, flush buffer first
      if (BLOCK_TAGS.includes(tagName) || tagName === 'img') {
        flushBuffer();
        
        // Helper to get trimmed content
        const getContent = (el: HTMLElement) => {
            let c = getInlineHtml(el).trim();
            if (c.startsWith('<br>')) c = c.substring(4).trim();
            return c;
        }

        // Handle specific block types
        switch (tagName) {
          case 'h1': blocks.push({ type: BlockType.HEADING_1, content: getContent(el) }); break;
          case 'h2': blocks.push({ type: BlockType.HEADING_2, content: getContent(el) }); break;
          case 'h3': case 'h4': case 'h5': case 'h6':
             blocks.push({ type: BlockType.HEADING_3, content: getContent(el) }); break;
          case 'p':
             // Check if it's an image-only paragraph
             const img = el.querySelector('img');
             if (img && !el.innerText.trim()) {
                 blocks.push({ type: BlockType.IMAGE, content: img.src });
             } else {
                 blocks.push({ type: BlockType.PARAGRAPH, content: getContent(el) });
             }
             break;
          case 'ul': case 'ol':
             Array.from(el.children).forEach(li => {
               if (li.tagName.toLowerCase() === 'li') {
                 const listType = tagName === 'ul' ? BlockType.BULLET_LIST : BlockType.NUMBERED_LIST;
                 blocks.push({ type: listType, content: getContent(li as HTMLElement) });
               }
             });
             break;
          case 'li': // Loose LIs
             blocks.push({ type: BlockType.BULLET_LIST, content: getContent(el) });
             break;
          case 'blockquote':
             blocks.push({ type: BlockType.QUOTE, content: getContent(el) });
             break;
          case 'pre':
             blocks.push({ type: BlockType.CODE, content: el.textContent || '' });
             break;
          case 'hr':
             blocks.push({ type: BlockType.DIVIDER, content: '' });
             break;
          case 'img':
             blocks.push({ type: BlockType.IMAGE, content: (el as HTMLImageElement).src });
             break;
          default:
             // Generic container (div, section, etc.) -> Recurse
             Array.from(el.childNodes).forEach(processNode);
             // Flush after processing container children to ensure separation
             flushBuffer(); 
             break;
        }
      }
    }
  };

  // Start processing
  Array.from(body.childNodes).forEach(processNode);
  flushBuffer(); // Final flush

  // Final fallback
  if (blocks.length === 0 && plainText.trim()) {
     return plainText.split('\n').map(line => ({ type: BlockType.PARAGRAPH, content: line }));
  }

  return blocks;
};