import { useState, useCallback } from 'react';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

interface CalculatorState {
  display: string;
  expression: string;
  previousValue: number | null;
  operator: string | null;
  waitingForOperand: boolean;
  history: HistoryItem[];
}

export function useCalculator() {
  const [state, setState] = useState<CalculatorState>({
    display: '0',
    expression: '',
    previousValue: null,
    operator: null,
    waitingForOperand: false,
    history: [],
  });

  const calculate = useCallback((left: number, right: number, op: string): number => {
    switch (op) {
      case '+':
        return left + right;
      case '-':
        return left - right;
      case '×':
        return left * right;
      case '÷':
        return right !== 0 ? left / right : 0;
      default:
        return right;
    }
  }, []);

  const formatNumber = useCallback((num: number): string => {
    const str = String(num);
    if (str.includes('e')) return str;
    const parts = str.split('.');
    if (parts[1] && parts[1].length > 10) {
      return num.toFixed(10).replace(/\.?0+$/, '');
    }
    return str;
  }, []);

  const handleButtonClick = useCallback((value: string) => {
    setState((prev) => {
      const { display, expression, previousValue, operator, waitingForOperand, history } = prev;

      if (value === 'C') {
        return {
          ...prev,
          display: '0',
          expression: '',
          previousValue: null,
          operator: null,
          waitingForOperand: false,
        };
      }

      if (value === '±') {
        const newValue = parseFloat(display) * -1;
        const newDisplay = formatNumber(newValue);
        if (expression && !waitingForOperand) {
          const lastNumberRegex = /[\d.]+$/;
          const newExpression = expression.replace(lastNumberRegex, newDisplay.startsWith('-') ? `(${newDisplay})` : newDisplay);
          return {
            ...prev,
            display: newDisplay,
            expression: newExpression,
          };
        }
        return {
          ...prev,
          display: newDisplay,
          expression: newDisplay.startsWith('-') ? `(${newDisplay})` : newDisplay,
        };
      }

      if (value === '%') {
        const newValue = parseFloat(display) / 100;
        const newDisplay = formatNumber(newValue);
        return {
          ...prev,
          display: newDisplay,
          expression: expression ? expression.replace(/[\d.]+$/, newDisplay) : newDisplay,
        };
      }

      if (value === '.') {
        if (waitingForOperand) {
          return {
            ...prev,
            display: '0.',
            expression: expression + '0.',
            waitingForOperand: false,
          };
        }
        if (!display.includes('.')) {
          return {
            ...prev,
            display: display + '.',
            expression: expression + '.',
          };
        }
        return prev;
      }

      if (['+', '-', '×', '÷'].includes(value)) {
        const currentValue = parseFloat(display);

        if (previousValue !== null && operator && !waitingForOperand) {
          const result = calculate(previousValue, currentValue, operator);
          const resultDisplay = formatNumber(result);
          return {
            ...prev,
            display: resultDisplay,
            expression: expression + ` ${value} `,
            previousValue: result,
            operator: value,
            waitingForOperand: true,
          };
        }

        const newExpression = expression || display;
        return {
          ...prev,
          expression: newExpression + ` ${value} `,
          previousValue: currentValue,
          operator: value,
          waitingForOperand: true,
        };
      }

      if (value === '=') {
        if (previousValue === null || operator === null) {
          return prev;
        }

        const currentValue = parseFloat(display);
        const result = calculate(previousValue, currentValue, operator);
        const resultDisplay = formatNumber(result);
        const fullExpression = expression.trim();

        const newHistoryItem: HistoryItem = {
          id: Date.now().toString(),
          expression: fullExpression,
          result: resultDisplay,
          timestamp: Date.now(),
        };

        return {
          ...prev,
          display: resultDisplay,
          expression: `${fullExpression} =`,
          previousValue: null,
          operator: null,
          waitingForOperand: true,
          history: [newHistoryItem, ...history].slice(0, 50),
        };
      }

      if (waitingForOperand) {
        const hasEquals = expression.includes('=');
        return {
          ...prev,
          display: value,
          expression: hasEquals ? value : expression + value,
          waitingForOperand: false,
        };
      }

      const newDisplay = display === '0' ? value : display + value;
      const newExpression = expression === '' || expression.endsWith('= ') 
        ? value 
        : (display === '0' && !expression.endsWith(' ') ? expression.slice(0, -1) + value : expression + value);

      return {
        ...prev,
        display: newDisplay,
        expression: newExpression.replace(/^0(?=\d)/, ''),
      };
    });
  }, [calculate, formatNumber]);

  const restoreFromHistory = useCallback((item: HistoryItem) => {
    setState((prev) => ({
      ...prev,
      display: item.result,
      expression: '',
      previousValue: parseFloat(item.result),
      operator: null,
      waitingForOperand: true,
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      history: [],
    }));
  }, []);

  return {
    display: state.display,
    expression: state.expression,
    history: state.history,
    handleButtonClick,
    restoreFromHistory,
    clearHistory,
  };
}
