import type { CalcState, HistoryItem, UnaryOperator, Constant, Operator } from '../types';
import { createInitialState } from '../types';
import type { Action } from './actions';
import type { Token, NumberToken } from './tokens';
import { evaluateTokens } from './shuntingYard';
import { formatNumber, generateId, generateExpressionString } from './format';

const MAX_HISTORY_ITEMS = 50;

export function reducer(state: CalcState, action: Action): CalcState {
  switch (action.type) {
    case 'clear':
      return {
        ...createInitialState(),
        history: state.history,
        mode: state.mode,
      };

    case 'digit':
      return handleDigit(state, action.digit);

    case 'decimal':
      return handleDecimal(state);

    case 'operator':
      return handleOperator(state, action.op);
      
    case 'unary':
      return handleUnary(state, action.op);

    case 'constant':
      return handleConstant(state, action.constant);

    case 'equals':
      return handleEquals(state);

    case 'percent':
      return handlePercent(state);

    case 'toggleSign':
      return handleToggleSign(state);

    case 'toggleMode':
      return { ...state, mode: state.mode === 'basic' ? 'scientific' : 'basic' };

    case 'restoreHistory':
      return handleRestoreHistory(state, action.item);

    case 'clearHistory':
      return { ...state, history: [] };
  }
}

function handleDigit(state: CalcState, digit: string): CalcState {
  if (state.phase === 'error' || state.phase === 'evaluated') {
    return {
      ...createInitialState(),
      history: state.history,
      mode: state.mode,
      display: digit,
      currentOperand: digit,
      isOperandEditable: true,
      phase: 'entering',
    };
  }

  const newOperand = state.isOperandEditable && state.currentOperand !== '0' 
    ? state.currentOperand + digit 
    : digit;

  return {
    ...state,
    display: newOperand,
    currentOperand: newOperand,
    isOperandEditable: true,
    expression: generateExpressionString(state.tokens, newOperand)
  };
}

function handleDecimal(state: CalcState): CalcState {
  if (state.phase === 'evaluated' || state.phase === 'error') {
     return handleDigit(state, '0.');
  }

  if (!state.isOperandEditable) {
      return handleDigit(state, '0.');
  }

  if (state.currentOperand.includes('.')) return state;

  const newOperand = state.currentOperand + '.';
  return {
      ...state,
      display: newOperand,
      currentOperand: newOperand,
      isOperandEditable: true,
      expression: generateExpressionString(state.tokens, newOperand)
  };
}

function handleOperator(state: CalcState, op: Operator): CalcState {
    if (!op) return state;
    if (state.phase === 'error') return state;

    let tokens = [...state.tokens];
    let currentOperand = state.currentOperand;

    if (state.phase === 'evaluated') {
        // Continue from result
        tokens = [{ type: 'number', value: parseFloat(currentOperand), text: currentOperand }];
    } else {
        if (!state.isOperandEditable) {
             // If not editable, we check if we should replace the last operator
             if (tokens.length > 0) {
                 const last = tokens[tokens.length - 1];
                 if (last.type === 'operator') {
                     tokens[tokens.length - 1] = { type: 'operator', value: op };
                     return {
                         ...state,
                         tokens,
                         expression: generateExpressionString(tokens, null)
                     };
                 }
             }
        } else {
            // Editable: Push the current operand
            const val = parseFloat(currentOperand);
            if (!isNaN(val)) {
                 tokens.push({ type: 'number', value: val, text: currentOperand });
            }
        }
    }

    tokens.push({ type: 'operator', value: op });

    return {
        ...state,
        tokens,
        currentOperand: currentOperand,
        display: currentOperand,
        expression: generateExpressionString(tokens, null),
        isOperandEditable: false,
        phase: 'entering'
    };
}

function handleUnary(state: CalcState, op: UnaryOperator): CalcState {
    if (state.phase === 'error') return state;

    const val = parseFloat(state.currentOperand);
    const text = state.currentOperand;

    // Local evaluation for immediate feedback
    let newVal = calculateUnary(val, op);

    if (!Number.isFinite(newVal) || Number.isNaN(newVal)) {
        return { ...state, phase: 'error', display: 'Error', expression: 'Error' };
    }

    let sourceText = text;
    
    let newTokens = [...state.tokens];
    let tokenToModifyIndex = -1;
    
    if (state.isOperandEditable) {
        sourceText = state.currentOperand;
    } else {
        if (newTokens.length > 0) {
            const last = newTokens[newTokens.length - 1];
            if (last.type === 'number') {
                 // We only wrap numbers. Since Constants are pushed as Numbers, this covers them.
                 sourceText = last.text || formatNumber(last.value);
                 tokenToModifyIndex = newTokens.length - 1;
                 newVal = calculateUnary(last.value, op); 
            }
        } else {
             sourceText = state.currentOperand;
        }
    }
    
    const finalDisplay = formatNumber(newVal);
    let newText = "";

    if (['sin','cos','tan','ln','log','sqrt'].includes(op)) {
        newText = `${op}(${sourceText})`;
    } else if (op === 'square') {
        newText = `sqr(${sourceText})`;
    } else if (op === 'reciprocal') {
        newText = `1/(${sourceText})`;
    }

    const token: Token = { 
        type: 'number', 
        value: newVal, 
        text: newText 
    };
    
    if (tokenToModifyIndex >= 0) {
        newTokens[tokenToModifyIndex] = token;
    } else {
        newTokens.push(token);
    }
    
    return {
        ...state,
        tokens: newTokens,
        display: finalDisplay,
        currentOperand: finalDisplay, 
        isOperandEditable: false,
        expression: generateExpressionString(newTokens, null),
        phase: 'entering' 
    };
}

function calculateUnary(val: number, op: UnaryOperator): number {
    switch(op) {
        case 'sin': return Math.sin(val);
        case 'cos': return Math.cos(val);
        case 'tan': return Math.tan(val);
        case 'ln': return Math.log(val);
        case 'log': return Math.log10(val);
        case 'sqrt': return (val < 0) ? NaN : Math.sqrt(val);
        case 'square': return Math.pow(val, 2);
        case 'reciprocal': return 1 / val;
        default: return val;
    }
}

function handleEquals(state: CalcState): CalcState {
    if (state.phase === 'error') return state;
    
    let tokens = [...state.tokens];
    if (state.isOperandEditable) {
        const val = parseFloat(state.currentOperand);
        if (!isNaN(val)) {
            tokens.push({ 
                type: 'number', 
                value: val, 
                text: state.currentOperand 
            });
        }
    }

    if (tokens.length === 0) return state;

    const result = evaluateTokens(tokens);
    
    if (result === null || !Number.isFinite(result)) {
         return {
             ...state,
             display: 'Error',
             expression: generateExpressionString(tokens, null) + ' =',
             phase: 'error'
         };
    }

    const resultDisplay = formatNumber(result);
    const exprString = generateExpressionString(tokens, null);
    
    const newHistoryItem: HistoryItem = {
        id: generateId(),
        expression: exprString,
        result: resultDisplay,
        tokens: tokens,
        timestamp: Date.now(),
        past: [],
    };

    return {
        ...state,
        display: resultDisplay,
        currentOperand: resultDisplay,
        tokens: [], 
        expression: exprString + ' =',
        isOperandEditable: false,
        phase: 'evaluated',
        history: [newHistoryItem, ...state.history].slice(0, MAX_HISTORY_ITEMS),
    };
}

function handleConstant(state: CalcState, constant: Constant): CalcState {
    const value = constant === 'PI' ? Math.PI : Math.E;
    const text = constant === 'PI' ? 'π' : 'e';
    const displayVal = formatNumber(value);
    
    const numToken: Token = {
        type: 'number',
        value: value,
        text: text
    };

    let newTokens = [...state.tokens];
    if (state.isOperandEditable) {
        newTokens.push(numToken);
    } else {
        newTokens.push(numToken);
    }
    
    return {
        ...state,
        tokens: newTokens,
        currentOperand: displayVal,
        display: displayVal,
        expression: generateExpressionString(newTokens, null),
        isOperandEditable: false,
        phase: 'entering'
    };
}

function handleToggleSign(state: CalcState): CalcState {
    if (state.phase === 'error') return state;
    
    let newTokens = [...state.tokens];
    let newVal: number;
    let newText: string;
    
    if (!state.isOperandEditable && newTokens.length > 0 && newTokens[newTokens.length - 1].type === 'number') {
        const last = newTokens[newTokens.length - 1] as NumberToken;
        newVal = -last.value;
        if (last.text.startsWith('-(') && last.text.endsWith(')')) {
            newText = last.text.slice(2, -1);
        } else if (last.text.startsWith('-')) {
             newText = last.text.substring(1);
        } else {
             newText = `-(${last.text})`;
        }
        
        newTokens[newTokens.length - 1] = {
             type: 'number',
             value: newVal,
             text: newText
        };
        
        return {
            ...state,
            tokens: newTokens,
            display: formatNumber(newVal),
            currentOperand: formatNumber(newVal),
            expression: generateExpressionString(newTokens, null),
            isOperandEditable: false
        };
    } else {
        const val = parseFloat(state.currentOperand);
        newVal = -val; const newDisplay = formatNumber(newVal);
        return {
            ...state,
            display: newDisplay,
            currentOperand: newDisplay
        };
    }
}

function handlePercent(state: CalcState): CalcState {
    const val = parseFloat(state.currentOperand);
    const newVal = val / 100; const newDisplay = formatNumber(newVal);
    
    const token: Token = {
        type: 'number',
        value: newVal,
        text: `${formatNumber(val)}%`
    };
    
    let newTokens = [...state.tokens];
    if (state.isOperandEditable) {
        newTokens.push(token);
    } else {
        if (newTokens.length > 0) newTokens[newTokens.length - 1] = token;
        else newTokens.push(token);
    }

    return {
        ...state,
        tokens: newTokens,
        display: newDisplay,
        currentOperand: newDisplay,
        isOperandEditable: false,
        expression: generateExpressionString(newTokens, null)
    };
}

function handleRestoreHistory(state: CalcState, item: HistoryItem): CalcState {
    return {
        ...state,
        display: item.result,
        currentOperand: item.result,
        tokens: item.tokens || [],
        expression: item.expression + ' =',
        isOperandEditable: false,
        phase: 'evaluated'
    };
}

export { createInitialState as initialState } from '../types';
