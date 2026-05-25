import { useCallback, useEffect, useState } from 'react';
import { useModeler } from './useModeler.js';
import { useEventBus } from './useEventBus.js';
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const cs = modeler.get('commandStack');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    setCanUndo(cs.canUndo());
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    modeler.get('commandStack').undo();
  }, [modeler]);

  const redo = useCallback(() => {
    if (!modeler) return;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    modeler.get('commandStack').redo();
  }, [modeler]);

  return { canUndo, canRedo, undo, redo };
}
