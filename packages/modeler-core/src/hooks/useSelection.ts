import { useCallback, useState } from 'react';
import { useEventBus } from './useEventBus.js';
import type { BpmnElement } from '../types.js';

/**
 * Returns the currently-selected element(s) in the modeler.
 *
 * - `null`        — nothing selected
 * - `BpmnElement` — single selection
 * - `BpmnElement[]` — multi-selection
 */
export function useSelection(): BpmnElement | BpmnElement[] | null {
  const [selection, setSelection] = useState<BpmnElement | BpmnElement[] | null>(null);

  const handler = useCallback((e: unknown) => {
    // bpmn-js fires selection.changed with { newSelection: Element[] }
    const newSelection = (e as { newSelection: BpmnElement[] }).newSelection;
    if (!newSelection || newSelection.length === 0) {
      setSelection(null);
    } else if (newSelection.length === 1) {
      setSelection(newSelection[0] as BpmnElement);
    } else {
      setSelection(newSelection);
    }
  }, []);

  useEventBus('selection.changed', handler);

  return selection;
}
