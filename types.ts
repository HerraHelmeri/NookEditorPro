import React from 'react';

export enum BlockType {
  PARAGRAPH = 'paragraph',
  HEADING_1 = 'heading-1',
  HEADING_2 = 'heading-2',
  HEADING_3 = 'heading-3',
  BULLET_LIST = 'bullet-list',
  NUMBERED_LIST = 'numbered-list',
  TODO = 'todo',
  QUOTE = 'quote',
  CODE = 'code',
  DIVIDER = 'divider',
  IMAGE = 'image',
  CALLOUT = 'callout',
  // Pseudo-types for actions
  SHAPE_RECTANGLE = 'shape-rectangle',
  SHAPE_CIRCLE = 'shape-circle'
}

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  properties?: Record<string, any>;
  children?: Block[]; // For nested structures if needed later
}

export interface Shape {
  id: string;
  type: 'rectangle' | 'circle';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  
  // Appearance
  opacity: number;
  locked: boolean;
  
  // Fill
  backgroundColor: string; // Hex, rgba, or gradient
  
  // Border / Stroke
  strokeColor: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted' | 'none';

  // Corners
  borderRadius: number; // Uniform value
  borderRadiusIndividual?: { tl: number; tr: number; bl: number; br: number };
  useIndividualBorderRadius: boolean;
}

export interface DocumentSettings {
  pageWidth: string; // e.g. '816px' (Standard), '100%' (Full), '640px' (Narrow)
  pageInset: number; // Padding inside the page (px)
  fontFamily: 'sans' | 'serif' | 'mono';
  fontSize: number; // Base font size (px)
  lineHeight: number; // Line height multiplier
  letterSpacing: number; // Letter spacing (px)
}

export interface DocumentStats {
  words: number;
  chars: number;
}

export interface EditorState {
  blocks: Block[];
  title: string;
}

export interface SlashMenuItem {
  key: string;
  label: string;
  type: BlockType;
  icon: React.ReactNode;
  description: string;
}

export interface SelectionState {
  blockId: string | null;
  offset: number;
}