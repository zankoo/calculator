import { useReducer, useCallback } from 'react';
import type { Digit, Operator, HistoryItem, CalcState, UnaryOperator } from '../types';
import { createInitialState } from '../types';
import { reducer } from '../engine/reducer';
import { actions } from '../engine/actions';
import { loadHistory, useHistoryPersistence } from './useHistoryPersistence';

const DIGIT_SET = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
const OPERATOR_SET = new Set(['+', '-', '×', '÷', '^']);

function isDigit(value: string): value is Digit {
  return DIGIT_SET.has(value);
}

function isOperator(value: string): value is Operator {
  return OPERATOR_SET.has(value);
}

function createInitialStateWithHistory(): CalcState {
  const baseState = createInitialState();
  return {
    ...baseState,
    history: loadHistory(),
  };
}

export function useCalculator() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialStateWithHistory);

  useHistoryPersistence(state.history);

  const handleButtonClick = useCallback((value: string) => {
    if (isDigit(value)) {
      dispatch(actions.digit(value));
      return;
    }

    if (isOperator(value)) {
      dispatch(actions.operator(value));
      return;
    }
    
    // Check for special mappings first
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

  return {
    display: state.display,
    expression: state.expression,
    history: state.history,
    mode: state.mode,
    handleButtonClick,
    restoreFromHistory,
    clearHistory,
    dispatch,
  };
}
