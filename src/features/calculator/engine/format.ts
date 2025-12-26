import type { Token } from './tokens';

const MAX_DISPLAY_DIGITS = 12;
const MAX_DECIMAL_PLACES = 10;

export function formatNumber(num: number): string {
  if (!Number.isFinite(num)) {
    return 'Error';
  }

  const str = String(num);

  if (str.includes('e')) {
    return str;
  }

  const parts = str.split('.');
  if (parts[1] && parts[1].length > MAX_DECIMAL_PLACES) {
    return num.toFixed(MAX_DECIMAL_PLACES).replace(/\.?0+$/, '');
  }

  if (str.length > MAX_DISPLAY_DIGITS && !str.includes('.')) {
    return num.toExponential(6);
  }

  return str;
}

export function formatExpressionValue(value: string): string {
  if (value.startsWith('-')) {
    return `(${value})`;
  }
  return value;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function generateExpressionString(tokens: Token[], currentPending: string | null): string {
  let str = '';
  for (const t of tokens) {
      if (t.type === 'number') str += t.text + ' ';
      else if (t.type === 'operator') str += t.value + ' ';
      else if (t.type === 'constant') str += (t.value === 'PI' ? 'π' : 'e') + ' ';
      else if (t.type === 'lparen') str += '( ';
      else if (t.type === 'rparen') str += ') ';
      else if (t.type === 'unary') str += t.value + '( '; // Should not happen with current logic, but for safety
  }
  if (currentPending !== null) {
      str += currentPending;
  }
  return str.trim();
}
