import type { Token } from './tokens';
import { evaluate as evaluateBinary } from './evaluate';
import { evaluateUnary } from './evaluateUnary';

// Precedence levels
const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '×': 2,
  '÷': 2,
  '^': 3,
};

// Associativity (Right-associative for ^, Left for others)
const ASSOCIATIVITY: Record<string, 'Left' | 'Right'> = {
  '^': 'Right',
};

export function evaluateTokens(tokens: Token[]): number | null {
  if (tokens.length === 0) return 0;
  
  const rpn = shuntingYard(tokens);
  return evaluateRPN(rpn);
}

function shuntingYard(tokens: Token[]): Token[] {
  const outputQueue: Token[] = [];
  const operatorStack: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'number' || token.type === 'constant') {
      outputQueue.push(token);
    } else if (token.type === 'unary') {
      // Functions are pushed to stack
      operatorStack.push(token);
    } else if (token.type === 'operator') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type !== 'lparen'
      ) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'operator') {
          const op1 = token.value;
          const op2 = top.value;
          const p1 = PRECEDENCE[op1] || 0;
          const p2 = PRECEDENCE[op2] || 0;
          
          if (
            (ASSOCIATIVITY[op1] !== 'Right' && p1 <= p2) ||
            (ASSOCIATIVITY[op1] === 'Right' && p1 < p2)
          ) {
            outputQueue.push(operatorStack.pop()!);
            continue;
          }
        } else if (top.type === 'unary') {
            // Unary operators (functions) always have higher precedence than binary ops here
            // because they bind immediately to their argument (or parenthesis)
            outputQueue.push(operatorStack.pop()!);
            continue;
        }
        break;
      }
      operatorStack.push(token);
    } else if (token.type === 'lparen') {
      operatorStack.push(token);
    } else if (token.type === 'rparen') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type !== 'lparen'
      ) {
        outputQueue.push(operatorStack.pop()!);
      }
      if (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type === 'lparen') {
        operatorStack.pop(); // Pop '('
        // If there is a function token at the top of the operator stack, pop it onto the output queue.
        if (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type === 'unary') {
           outputQueue.push(operatorStack.pop()!);
        }
      }
    }
  }

  while (operatorStack.length > 0) {
    outputQueue.push(operatorStack.pop()!);
  }

  return outputQueue;
}

function evaluateRPN(rpn: Token[]): number | null {
  const stack: number[] = [];

  for (const token of rpn) {
    if (token.type === 'number') {
      stack.push(token.value);
    } else if (token.type === 'constant') {
       stack.push(token.value === 'PI' ? Math.PI : Math.E);
    } else if (token.type === 'operator') {
      if (stack.length < 2) return null; // Error: Not enough operands
      const right = stack.pop()!;
      const left = stack.pop()!;
      const result = evaluateBinary(left, right, token.value);
      if (result === null) return null; // Div by zero
      stack.push(result);
    } else if (token.type === 'unary') {
      if (stack.length < 1) return null;
      const val = stack.pop()!;
      const result = evaluateUnary(val, token.value);
      if (isNaN(result) || !isFinite(result)) return null;
      stack.push(result);
    }
  }

  return stack.length === 1 ? stack[0] : null;
}
