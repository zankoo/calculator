import type { Token } from './engine/tokens';

export type Operator = '+' | '-' | '×' | '÷' | '^';

export type UnaryOperator = 'sin' | 'cos' | 'tan' | 'ln' | 'log' | 'sqrt' | 'square' | 'reciprocal';

export type Constant = 'PI' | 'E';

export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export type Phase = 'entering' | 'evaluated' | 'error';

export interface CalcSnapshot {
  display: string;
  expression: string;
  tokens: Token[];
  currentOperand: string;
  isOperandEditable: boolean;
  phase: Phase;
  mode: 'basic' | 'scientific';
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  tokens: Token[];
  timestamp: number;
  past: CalcSnapshot[];
}

export interface CalcState {
  display: string;         // Current number being typed (e.g. "12.")
  expression: string;      // Full expression text (for UI display)
  tokens: Token[];         // History of parsed tokens
  currentOperand: string;  // Buffer for digit input
  isOperandEditable: boolean; // True if we are typing a number, False if we just evaluated or added op
  phase: Phase;
  history: HistoryItem[];
  mode: 'basic' | 'scientific';
}

export function createInitialState(): CalcState {
  return {
    display: '0',
    expression: '',
    tokens: [],
    currentOperand: '0',
    isOperandEditable: true,
    phase: 'entering',
    history: [],
    mode: 'basic',
  };
}
