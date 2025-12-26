import { describe, it, expect } from 'vitest';
import { createInitialState } from '../types';
import { actions } from './actions';
import { undoableReducer, createUndoableState, canUndo, canRedo } from './undoable';

describe('undoable reducer', () => {
  function initialState() {
    return createUndoableState(createInitialState());
  }

  describe('undo/redo basic', () => {
    it('undo restores previous state after digit', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      expect(s.present.display).toBe('5');
      expect(canUndo(s)).toBe(true);
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('0');
      expect(canUndo(s)).toBe(false);
    });

    it('redo restores undone state', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('0');
      expect(canRedo(s)).toBe(true);
      
      s = undoableReducer(s, actions.redo());
      expect(s.present.display).toBe('5');
      expect(canRedo(s)).toBe(false);
    });

    it('new action clears future stack', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.undo());
      expect(canRedo(s)).toBe(true);
      
      s = undoableReducer(s, actions.digit('3'));
      expect(canRedo(s)).toBe(false);
      expect(s.present.display).toBe('3');
    });
  });

  describe('undo after operations', () => {
    it('undo restores state after operator', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.operator('+'));
      expect(s.present.tokens.length).toBe(2);
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.tokens.length).toBe(0);
      expect(s.present.display).toBe('5');
    });

    it('equals preserves undo stack for immediate undo', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.operator('+'));
      s = undoableReducer(s, actions.digit('3'));
      expect(canUndo(s)).toBe(true);
      
      s = undoableReducer(s, actions.equals());
      expect(s.present.display).toBe('8');
      expect(s.present.phase).toBe('evaluated');
      expect(canUndo(s)).toBe(true);
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('3');
    });
  });

  describe('clear behavior', () => {
    it('clear resets undo/redo stacks', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.operator('+'));
      s = undoableReducer(s, actions.digit('3'));
      expect(canUndo(s)).toBe(true);
      
      s = undoableReducer(s, actions.clear());
      expect(canUndo(s)).toBe(false);
      expect(canRedo(s)).toBe(false);
      expect(s.present.display).toBe('0');
    });
  });

  describe('history preservation', () => {
    it('undo does not affect calculation history', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.operator('+'));
      s = undoableReducer(s, actions.digit('3'));
      s = undoableReducer(s, actions.equals());
      const historyLength = s.present.history.length;
      expect(historyLength).toBe(1);
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.history.length).toBe(historyLength);
    });

    it('restoreHistory restores undo stack from history item', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('3'));
      s = undoableReducer(s, actions.operator('+'));
      s = undoableReducer(s, actions.digit('5'));
      s = undoableReducer(s, actions.equals());
      expect(s.present.display).toBe('8');
      expect(s.present.history.length).toBe(1);
      
      const historyItem = s.present.history[0];
      expect(historyItem.past.length).toBeGreaterThan(0);
      
      s = undoableReducer(s, actions.restoreHistory(historyItem));
      expect(s.present.display).toBe('8');
      expect(canUndo(s)).toBe(true);
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('5');
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.expression).toContain('3');
    });
  });

  describe('edge cases', () => {
    it('undo on empty past does nothing', () => {
      let s = initialState();
      const before = s;
      s = undoableReducer(s, actions.undo());
      expect(s).toBe(before);
    });

    it('redo on empty future does nothing', () => {
      let s = initialState();
      const before = s;
      s = undoableReducer(s, actions.redo());
      expect(s).toBe(before);
    });

    it('toggleMode does not create snapshot', () => {
      let s = initialState();
      s = undoableReducer(s, actions.toggleMode());
      expect(s.present.mode).toBe('scientific');
      expect(canUndo(s)).toBe(false);
    });

    it('clearHistory does not create snapshot', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('1'));
      s = undoableReducer(s, actions.operator('+'));
      s = undoableReducer(s, actions.digit('1'));
      s = undoableReducer(s, actions.equals());
      const pastLength = s.past.length;
      
      s = undoableReducer(s, actions.clearHistory());
      expect(s.past.length).toBe(pastLength);
    });
  });

  describe('multiple undo/redo', () => {
    it('can undo multiple steps', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('1'));
      s = undoableReducer(s, actions.digit('2'));
      s = undoableReducer(s, actions.digit('3'));
      expect(s.present.display).toBe('123');
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('12');
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('1');
      
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('0');
    });

    it('can redo multiple steps', () => {
      let s = initialState();
      s = undoableReducer(s, actions.digit('1'));
      s = undoableReducer(s, actions.digit('2'));
      s = undoableReducer(s, actions.digit('3'));
      s = undoableReducer(s, actions.undo());
      s = undoableReducer(s, actions.undo());
      s = undoableReducer(s, actions.undo());
      expect(s.present.display).toBe('0');
      
      s = undoableReducer(s, actions.redo());
      expect(s.present.display).toBe('1');
      
      s = undoableReducer(s, actions.redo());
      expect(s.present.display).toBe('12');
      
      s = undoableReducer(s, actions.redo());
      expect(s.present.display).toBe('123');
    });
  });
});
