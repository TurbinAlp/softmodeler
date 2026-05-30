import { useCallback, useEffect, useState } from 'react';
import { useModeler } from './useModeler.js';
import { useEventBus } from './useEventBus.js';
import { getService } from '../types.js';
import type { CommandStackState } from '../types.js';

/**
 * Exposes undo/redo state and actions from the bpmn-js command stack.
 */
export function useCommandStack(): CommandStackState {
  const modeler = useModeler();
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const refresh = useCallback(() => {
    if (!modeler) return;
    const cs = getService(modeler, 'commandStack');
    setCanUndo(cs.canUndo());
    setCanRedo(cs.canRedo());
  }, [modeler]);

  // Seed on mount
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Re-read whenever the command stack changes
  const handler = useCallback(() => {
    refresh();
  }, [refresh]);

  useEventBus('commandStack.changed', handler);

  const undo = useCallback(() => {
    if (!modeler) return;
    getService(modeler, 'commandStack').undo();
  }, [modeler]);

  const redo = useCallback(() => {
    if (!modeler) return;
    getService(modeler, 'commandStack').redo();
  }, [modeler]);

  return { canUndo, canRedo, undo, redo };
}
