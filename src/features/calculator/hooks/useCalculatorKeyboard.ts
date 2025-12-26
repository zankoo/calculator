import { useEffect, useCallback } from 'react';
import type { UndoableAction } from '../engine/actions';
import { actions } from '../engine/actions';

type KeyMapping = {
  [key: string]: UndoableAction | undefined;
};

const DIGIT_KEYS: KeyMapping = {
  '0': actions.digit('0'),
  '1': actions.digit('1'),
  '2': actions.digit('2'),
  '3': actions.digit('3'),
  '4': actions.digit('4'),
  '5': actions.digit('5'),
  '6': actions.digit('6'),
  '7': actions.digit('7'),
  '8': actions.digit('8'),
  '9': actions.digit('9'),
};

const OPERATOR_KEYS: KeyMapping = {
  '+': actions.operator('+'),
  '-': actions.operator('-'),
  '*': actions.operator('×'),
  '/': actions.operator('÷'),
  'x': actions.operator('×'),
  'X': actions.operator('×'),
};

const SPECIAL_KEYS: KeyMapping = {
  'Enter': actions.equals(),
  '=': actions.equals(),
  'Escape': actions.clear(),
  'c': actions.clear(),
  'C': actions.clear(),
  'Delete': actions.clear(),
  '.': actions.decimal(),
  ',': actions.decimal(),
  '%': actions.percent(),
};

function keyToAction(event: KeyboardEvent): UndoableAction | null {
  const { key, shiftKey, ctrlKey, metaKey } = event;

  if ((ctrlKey || metaKey) && key === 'z') {
    return shiftKey ? actions.redo() : actions.undo();
  }

  if ((ctrlKey || metaKey) && key === 'y') {
    return actions.redo();
  }

  if (DIGIT_KEYS[key]) {
    return DIGIT_KEYS[key]!;
  }

  if (OPERATOR_KEYS[key]) {
    return OPERATOR_KEYS[key]!;
  }

  if (SPECIAL_KEYS[key]) {
    return SPECIAL_KEYS[key]!;
  }

  if (shiftKey && key === '=') {
    return actions.operator('+');
  }

  if (shiftKey && key === '8') {
    return actions.operator('×');
  }

  if (shiftKey && key === '5') {
    return actions.percent();
  }

  return null;
}

export function useCalculatorKeyboard(dispatch: React.Dispatch<UndoableAction>) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const action = keyToAction(event);
      if (action) {
        event.preventDefault();
        dispatch(action);
      }
    },
    [dispatch]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
