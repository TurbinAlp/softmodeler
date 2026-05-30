import { useCallback, useEffect, useState } from 'react';
import { useModeler } from './useModeler.js';
import { useEventBus } from './useEventBus.js';
import { getService } from '../types.js';
import type { BpmnElement } from '../types.js';

/**
 * Returns a single element from the element registry by ID.
 * Re-reads when `element.changed` fires for the given element.
 */
export function useElement(id: string | undefined): BpmnElement | null {
  const modeler = useModeler();
  const [element, setElement] = useState<BpmnElement | null>(null);

  // Initial read (and re-read when id or modeler changes)
  useEffect(() => {
    if (!modeler || !id) {
      setElement(null);
      return;
    }
    setElement(getService(modeler, 'elementRegistry').get(id) ?? null);
  }, [modeler, id]);

  // Re-read on element.changed
  const handler = useCallback(
    (e: unknown) => {
      const changed = (e as { element: BpmnElement }).element;
      if (changed?.id === id && modeler) {
        setElement(getService(modeler, 'elementRegistry').get(id) ?? null);
      }
    },
    [modeler, id],
  );

  useEventBus('element.changed', handler);

  return element;
}
