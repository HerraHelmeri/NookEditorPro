import { useState, useCallback } from 'react';

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function useHistory<T>(initialState: T) {
  const [history, setHistory] = useState<HistoryState<T>>({
    past: [],
    present: initialState,
    future: [],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      const newPast = curr.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      const newFuture = curr.future.slice(1);
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  /**
   * Updates the state.
   * @param newState The new state value.
   * @param overwrite If true, updates 'present' without adding the previous 'present' to 'past'. 
   *                  Useful for sliders, color pickers, or continuous inputs.
   */
  const set = useCallback((newState: T | ((prev: T) => T), overwrite: boolean = false) => {
    setHistory((curr) => {
      const resolvedState = typeof newState === 'function' 
        ? (newState as (prev: T) => T)(curr.present) 
        : newState;

      if (resolvedState === curr.present) return curr;

      if (overwrite) {
        return {
          ...curr,
          present: resolvedState,
        };
      }

      return {
        past: [...curr.past, curr.present],
        present: resolvedState,
        future: [],
      };
    });
  }, []);

  return {
    state: history.present,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    history
  };
}