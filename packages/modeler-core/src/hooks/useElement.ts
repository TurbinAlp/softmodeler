import { useCallback, useEffect, useState } from 'react';
import { useModeler } from './useModeler.js';
import { useEventBus } from './useEventBus.js';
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const el = modeler.get('elementRegistry').get(id) ?? null;
    setElement(el);
  }, [modeler, id]);

  // Re-read on element.changed
  const handler = useCallback(
    (e: unknown) => {
      const changed = (e as { element: BpmnElement }).element;
      if (changed?.id === id && modeler) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        const fresh = modeler.get('elementRegistry').get(id) ?? null;
        setElement(fresh);
      }
    },
    [modeler, id],
  );

  useEventBus('element.changed', handler);

  return element;
}
