import type { Digit, Operator, UnaryOperator, Constant, HistoryItem } from '../types';

export interface DigitAction {
  type: 'digit';
  digit: Digit;
}

export interface OperatorAction {
  type: 'operator';
  op: Operator;
}

export interface UnaryAction {
  type: 'unary';
  op: UnaryOperator;
}

export interface ConstantAction {
  type: 'constant';
  constant: Constant;
}

export interface EqualsAction {
  type: 'equals';
}

export interface ClearAction {
  type: 'clear';
}

export interface DecimalAction {
  type: 'decimal';
}

export interface PercentAction {
  type: 'percent';
}

export interface ToggleSignAction {
  type: 'toggleSign';
}

export interface ToggleModeAction {
  type: 'toggleMode';
}

export interface RestoreHistoryAction {
  type: 'restoreHistory';
  item: HistoryItem;
}

export interface ClearHistoryAction {
  type: 'clearHistory';
}

export interface UndoAction {
  type: 'undo';
}

export interface RedoAction {
  type: 'redo';
}

export type Action =
  | DigitAction
  | OperatorAction
  | UnaryAction
  | ConstantAction
  | EqualsAction
  | ClearAction
  | DecimalAction
  | PercentAction
  | ToggleSignAction
  | ToggleModeAction
  | RestoreHistoryAction
  | ClearHistoryAction;

export type UndoableAction = Action | UndoAction | RedoAction;

export const actions = {
  digit: (digit: Digit): DigitAction => ({ type: 'digit', digit }),
  operator: (op: Operator): OperatorAction => ({ type: 'operator', op }),
  unary: (op: UnaryOperator): UnaryAction => ({ type: 'unary', op }),
  constant: (constant: Constant): ConstantAction => ({ type: 'constant', constant }),
  equals: (): EqualsAction => ({ type: 'equals' }),
  clear: (): ClearAction => ({ type: 'clear' }),
  decimal: (): DecimalAction => ({ type: 'decimal' }),
  percent: (): PercentAction => ({ type: 'percent' }),
  toggleSign: (): ToggleSignAction => ({ type: 'toggleSign' }),
  toggleMode: (): ToggleModeAction => ({ type: 'toggleMode' }),
  restoreHistory: (item: HistoryItem): RestoreHistoryAction => ({ type: 'restoreHistory', item }),
  clearHistory: (): ClearHistoryAction => ({ type: 'clearHistory' }),
  undo: (): UndoAction => ({ type: 'undo' }),
  redo: (): RedoAction => ({ type: 'redo' }),
} as const;
