import { useState, useCallback, useRef } from 'react';

export function useHistory(initialText = '', maxSteps = 40) {
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const lastSavedRef = useRef(initialText);

  const pushState = useCallback(
    (previousText, nextText) => {
      if (previousText === nextText) return;
      setPast((prev) => {
        const updated = [...prev, previousText];
        return updated.length > maxSteps ? updated.slice(updated.length - maxSteps) : updated;
      });
      setFuture([]);
      lastSavedRef.current = nextText;
    },
    [maxSteps]
  );

  const undo = useCallback(
    (currentText) => {
      if (past.length === 0) return null;
      const previous = past[past.length - 1];
      setPast((prev) => prev.slice(0, -1));
      setFuture((prev) => [currentText, ...prev].slice(0, maxSteps));
      lastSavedRef.current = previous;
      return previous;
    },
    [past, maxSteps]
  );

  const redo = useCallback(
    (currentText) => {
      if (future.length === 0) return null;
      const next = future[0];
      setFuture((prev) => prev.slice(1));
      setPast((prev) => [...prev, currentText].slice(-maxSteps));
      lastSavedRef.current = next;
      return next;
    },
    [future, maxSteps]
  );

  const resetHistory = useCallback((text = '') => {
    setPast([]);
    setFuture([]);
    lastSavedRef.current = text;
  }, []);

  return {
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    pushState,
    undo,
    redo,
    resetHistory,
  };
}
