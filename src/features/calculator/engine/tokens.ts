import type { Operator, UnaryOperator, Constant } from '../types';

export type TokenType = 'number' | 'operator' | 'unary' | 'constant' | 'lparen' | 'rparen';

export interface NumberToken {
  type: 'number';
  value: number;
  text: string; // "5", "3.14"
}

export interface OperatorToken {
  type: 'operator';
  value: Operator;
}

export interface UnaryToken {
  type: 'unary';
  value: UnaryOperator;
}

export interface ConstantToken {
  type: 'constant';
  value: Constant;
}

export interface LParenToken {
  type: 'lparen';
}

export interface RParenToken {
  type: 'rparen';
}

export type Token = NumberToken | OperatorToken | UnaryToken | ConstantToken | LParenToken | RParenToken;
