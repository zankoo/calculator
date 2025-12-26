import type { CalcState, CalcSnapshot, HistoryItem } from '../types';
import type { Action } from './actions';
import { reducer } from './reducer';

const MAX_UNDO_DEPTH = 50;

export interface UndoableState {
  past: CalcSnapshot[];
  present: CalcState;
  future: CalcSnapshot[];
}

export interface UndoAction {
  type: 'undo';
}

export interface RedoAction {
  type: 'redo';
}

export type UndoableAction = Action | UndoAction | RedoAction;

const SNAPSHOT_ACTIONS = new Set([
  'digit',
  'operator',
  'unary',
  'constant',
  'decimal',
  'percent',
  'toggleSign',
]);

function extractSnapshot(state: CalcState): CalcSnapshot {
  return {
    display: state.display,
    expression: state.expression,
    tokens: state.tokens,
    currentOperand: state.currentOperand,
    isOperandEditable: state.isOperandEditable,
    phase: state.phase,
    mode: state.mode,
  };
}

function restoreFromSnapshot(snapshot: CalcSnapshot, history: HistoryItem[]): CalcState {
  return {
    ...snapshot,
    history,
  };
}

function snapshotsDiffer(a: CalcSnapshot, b: CalcSnapshot): boolean {
  return (
    a.display !== b.display ||
    a.expression !== b.expression ||
    a.currentOperand !== b.currentOperand ||
    a.isOperandEditable !== b.isOperandEditable ||
    a.phase !== b.phase ||
    a.tokens.length !== b.tokens.length
  );
}

export function createUndoableState(initialState: CalcState): UndoableState {
  return {
    past: [],
    present: initialState,
    future: [],
  };
}

export function undoableReducer(state: UndoableState, action: UndoableAction): UndoableState {
  const { past, present, future } = state;

  switch (action.type) {
    case 'undo': {
      if (past.length === 0) return state;
      
      const previous = past[past.length - 1];
      const newPast = past.slice(0, -1);
      
      return {
        past: newPast,
        present: restoreFromSnapshot(previous, present.history),
        future: [extractSnapshot(present), ...future],
      };
    }

    case 'redo': {
      if (future.length === 0) return state;
      
      const next = future[0];
      const newFuture = future.slice(1);
      
      return {
        past: [...past, extractSnapshot(present)],
        present: restoreFromSnapshot(next, present.history),
        future: newFuture,
      };
    }

    case 'clear': {
      const nextPresent = reducer(present, action);
      return {
        past: [],
        present: nextPresent,
        future: [],
      };
    }

    case 'equals': {
      const currentSnapshot = extractSnapshot(present);
      const fullPast = [...past, currentSnapshot];
      
      const nextPresent = reducer(present, action);
      
      if (nextPresent.history.length > present.history.length) {
        const [newItem, ...restHistory] = nextPresent.history;
        const itemWithPast: HistoryItem = { ...newItem, past: fullPast };
        return {
          past: fullPast,
          present: { ...nextPresent, history: [itemWithPast, ...restHistory] },
          future: [],
        };
      }
      
      return {
        past: fullPast,
        present: nextPresent,
        future: [],
      };
    }

    case 'restoreHistory': {
      const nextPresent = reducer(present, action);
      const restoredPast = action.item.past || [];
      return {
        past: restoredPast,
        present: nextPresent,
        future: [],
      };
    }

    default: {
      const nextPresent = reducer(present, action);
      
      const shouldSnapshot = SNAPSHOT_ACTIONS.has(action.type);
      const currentSnapshot = extractSnapshot(present);
      const nextSnapshot = extractSnapshot(nextPresent);
      const hasMeaningfulChange = snapshotsDiffer(currentSnapshot, nextSnapshot);
      
      if (shouldSnapshot && hasMeaningfulChange) {
        const newPast = [...past, currentSnapshot].slice(-MAX_UNDO_DEPTH);
        return {
          past: newPast,
          present: nextPresent,
          future: [],
        };
      }
      
      return {
        ...state,
        present: nextPresent,
      };
    }
  }
}

export function canUndo(state: UndoableState): boolean {
  return state.past.length > 0;
}

export function canRedo(state: UndoableState): boolean {
  return state.future.length > 0;
}
