import { describe, it, expect } from 'vitest';
import { reducer, initialState } from './reducer';
import { actions } from './actions';

describe('calculator reducer', () => {
  describe('basic operations', () => {
    it('computes 1 + 2 = 3', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('3');
      expect(s.phase).toBe('evaluated');
    });

    it('computes 5 - 3 = 2', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('-'));
      s = reducer(s, actions.digit('3'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('2');
    });

    it('computes 4 × 3 = 12', () => {
      let s = initialState();
      s = reducer(s, actions.digit('4'));
      s = reducer(s, actions.operator('×'));
      s = reducer(s, actions.digit('3'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('12');
    });

    it('computes 8 ÷ 2 = 4', () => {
      let s = initialState();
      s = reducer(s, actions.digit('8'));
      s = reducer(s, actions.operator('÷'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('4');
    });
  });

  describe('chained operations', () => {
    it('computes 2 + 3 + 4 = 9', () => {
      let s = initialState();
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('3'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('4'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('9');
    });

    it('computes 10 - 3 - 2 = 5', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.digit('0'));
      s = reducer(s, actions.operator('-'));
      s = reducer(s, actions.digit('3'));
      s = reducer(s, actions.operator('-'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('5');
    });
  });

  describe('decimal handling', () => {
    it('computes 1.5 + 2.5 = 4', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('4');
    });

    it('starts with decimal: .5 + .5 = 1', () => {
      let s = initialState();
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('1');
    });

    it('ignores multiple decimals', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.decimal());
      s = reducer(s, actions.digit('5'));
      expect(s.display).toBe('1.55');
    });
  });

  describe('special operations', () => {
    it('percentage: 50% = 0.5', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.digit('0'));
      s = reducer(s, actions.percent());
      expect(s.display).toBe('0.5');
    });

    it('toggle sign: 5 ± = -5', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.toggleSign());
      expect(s.display).toBe('-5');
    });

    it('toggle sign twice: 5 ± ± = 5', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.toggleSign());
      s = reducer(s, actions.toggleSign());
      expect(s.display).toBe('5');
    });
  });

  describe('clear', () => {
    it('clears display and expression', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('3'));
      s = reducer(s, actions.clear());
      expect(s.display).toBe('0');
      expect(s.expression).toBe('');
      expect(s.phase).toBe('entering');
    });

    it('preserves history after clear', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      const historyLength = s.history.length;
      s = reducer(s, actions.clear());
      expect(s.history.length).toBe(historyLength);
    });
  });

  describe('edge cases', () => {
    it('division by zero shows Error', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('÷'));
      s = reducer(s, actions.digit('0'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('Error');
      expect(s.phase).toBe('error');
    });

    it('can start new calculation after result', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('3');
      s = reducer(s, actions.digit('5'));
      expect(s.display).toBe('5');
      expect(s.phase).toBe('entering');
    });

    it('can continue calculation after result with operator', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('3');
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('7'));
      s = reducer(s, actions.equals());
      expect(s.display).toBe('10');
    });
  });

  describe('history', () => {
    it('adds to history after equals', () => {
      let s = initialState();
      expect(s.history.length).toBe(0);
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('2'));
      s = reducer(s, actions.equals());
      expect(s.history.length).toBe(1);
      expect(s.history[0].result).toBe('3');
    });

    it('restores from history', () => {
      let s = initialState();
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('5'));
      s = reducer(s, actions.equals());
      const historyItem = s.history[0];
      s = reducer(s, actions.clear());
      s = reducer(s, actions.restoreHistory(historyItem));
      expect(s.display).toBe('10');
    });

    it('clears history', () => {
      let s = initialState();
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.operator('+'));
      s = reducer(s, actions.digit('1'));
      s = reducer(s, actions.equals());
      expect(s.history.length).toBe(1);
      s = reducer(s, actions.clearHistory());
      expect(s.history.length).toBe(0);
    });
  });
});
