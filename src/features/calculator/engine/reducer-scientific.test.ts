import { describe, it, expect } from 'vitest';
import { reducer } from './reducer';
import { actions } from './actions';
import { createInitialState } from '../types';

describe('calculator reducer - scientific mode with Priority', () => {
  it('should toggle mode', () => {
    let s = createInitialState();
    expect(s.mode).toBe('basic');
    s = reducer(s, actions.toggleMode());
    expect(s.mode).toBe('scientific');
  });

  it('should respect order of operations (1 + 2 * 3 = 7)', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('1'));
    s = reducer(s, actions.operator('+'));
    s = reducer(s, actions.digit('2'));
    s = reducer(s, actions.operator('×'));
    s = reducer(s, actions.digit('3'));
    s = reducer(s, actions.equals());
    expect(s.display).toBe('7'); // Not 9
  });

  it('should stack unary operations display (ln(log(10)))', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('1'));
    s = reducer(s, actions.digit('0')); // 10
    // log(10) = 1
    s = reducer(s, actions.unary('log'));
    expect(s.display).toBe('1');
    expect(s.expression).toContain('log(10)');
    
    // ln(1) = 0
    s = reducer(s, actions.unary('ln'));
    expect(s.display).toBe('0');
    expect(s.expression).toContain('ln(log(10))'); // Stacking!
  });

  it('should save history for single number equals', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('5'));
    s = reducer(s, actions.equals());
    expect(s.history.length).toBe(1);
    expect(s.history[0].result).toBe('5');
  });

  it('should save history for unary calculation', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('9'));
    s = reducer(s, actions.unary('sqrt')); // 3
    s = reducer(s, actions.equals());
    expect(s.history.length).toBe(1);
    expect(s.history[0].result).toBe('3');
    expect(s.history[0].expression).toContain('sqrt(9)');
  });
  
  it('should handle powers correctly (2^3 = 8)', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('2'));
    s = reducer(s, actions.operator('^'));
    s = reducer(s, actions.digit('3'));
    s = reducer(s, actions.equals());
    expect(s.display).toBe('8');
  });

  it('should handle constants replacement', () => {
    let s = createInitialState();
    s = reducer(s, actions.digit('5'));
    s = reducer(s, actions.constant('PI'));
    expect(s.display).not.toBe('5');
    expect(parseFloat(s.display)).toBeCloseTo(Math.PI);
    // Should behave as number token
    s = reducer(s, actions.operator('+'));
    s = reducer(s, actions.digit('1'));
    s = reducer(s, actions.equals());
    expect(parseFloat(s.display)).toBeCloseTo(Math.PI + 1);
  });
});
