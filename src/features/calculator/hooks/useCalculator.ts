import { useReducer, useCallback } from 'react';
import type { Digit, Operator, HistoryItem, UnaryOperator } from '../types';
import { createInitialState } from '../types';
import { actions } from '../engine/actions';
import { loadHistory, useHistoryPersistence } from './useHistoryPersistence';
import { undoableReducer, createUndoableState, canUndo, canRedo } from '../engine/undoable';
import type { UndoableState } from '../engine/undoable';

const DIGIT_SET = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
const OPERATOR_SET = new Set(['+', '-', '×', '÷', '^']);

function isDigit(value: string): value is Digit {
  return DIGIT_SET.has(value);
}

function isOperator(value: string): value is Operator {
  return OPERATOR_SET.has(value);
}

function createInitialUndoableState(): UndoableState {
  const baseState = createInitialState();
  const stateWithHistory = {
    ...baseState,
    history: loadHistory(),
  };
  return createUndoableState(stateWithHistory);
}

export function useCalculator() {
  const [state, dispatch] = useReducer(undoableReducer, undefined, createInitialUndoableState);
  const calcState = state.present;

  useHistoryPersistence(calcState.history);

  const handleButtonClick = useCallback((value: string) => {
    if (isDigit(value)) {
      dispatch(actions.digit(value));
      return;
    }

    if (isOperator(value)) {
      dispatch(actions.operator(value));
      return;
    }
    
    switch (value) {
      case '=':
        dispatch(actions.equals());
        break;
      case 'C':
        dispatch(actions.clear());
        break;
      case '.':
        dispatch(actions.decimal());
        break;
      case '%':
        dispatch(actions.percent());
        break;
      case '±':
        dispatch(actions.toggleSign());
        break;
      case 'Mode':
      case 'mode':
        dispatch(actions.toggleMode());
        break;
      case 'x²':
        dispatch(actions.unary('square'));
        break;
      case '√':
        dispatch(actions.unary('sqrt'));
        break;
      case '1/x':
        dispatch(actions.unary('reciprocal'));
        break;
      case 'xʸ':
        dispatch(actions.operator('^'));
        break;
      case 'π':
        dispatch(actions.constant('PI'));
        break;
      case 'e':
        dispatch(actions.constant('E'));
        break;
      case 'sin':
      case 'cos':
      case 'tan':
      case 'ln':
      case 'log':
        dispatch(actions.unary(value as UnaryOperator));
        break;
    }
  }, []);

  const restoreFromHistory = useCallback((item: HistoryItem) => {
    dispatch(actions.restoreHistory(item));
  }, []);

  const clearHistory = useCallback(() => {
    dispatch(actions.clearHistory());
  }, []);

  const undo = useCallback(() => {
    dispatch(actions.undo());
  }, []);

  const redo = useCallback(() => {
    dispatch(actions.redo());
  }, []);

  return {
    display: calcState.display,
    expression: calcState.expression,
    history: calcState.history,
    mode: calcState.mode,
    canUndo: canUndo(state),
    canRedo: canRedo(state),
    handleButtonClick,
    restoreFromHistory,
    clearHistory,
    undo,
    redo,
    dispatch,
  };
}
