import type { Operator } from '../types';

export function evaluate(left: number, right: number, op: Operator): number | null {
  switch (op) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '×':
      return left * right;
    case '÷':
      return right === 0 ? null : left / right;
    case '^':
      return Math.pow(left, right);
  }
}

export function isError(value: number | null): value is null {
  return value === null;
}

export function isValidNumber(value: number): boolean {
  return Number.isFinite(value);
}
