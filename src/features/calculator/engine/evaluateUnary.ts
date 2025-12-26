import type { UnaryOperator } from '../types';

export function evaluateUnary(value: number, op: UnaryOperator): number {
  switch (op) {
    case 'sin':
      return Math.sin(value);
    case 'cos':
      return Math.cos(value);
    case 'tan':
      return Math.tan(value);
    case 'ln':
      return Math.log(value);
    case 'log':
      return Math.log10(value);
    case 'sqrt':
      if (value < 0) return NaN;
      return Math.sqrt(value);
    case 'square':
      return Math.pow(value, 2);
    case 'reciprocal':
      if (value === 0) return Infinity; // Or handle as error upstream
      return 1 / value;
    default:
      return value;
  }
}
