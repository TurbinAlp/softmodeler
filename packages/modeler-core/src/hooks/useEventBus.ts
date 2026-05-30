import { useEffect } from 'react';
import { useModeler } from './useModeler.js';
import { getService } from '../types.js';

/**
 * Subscribe to an arbitrary bpmn-js event.
 *
 * The subscription is automatically created when the modeler becomes available
 * and torn down on unmount or when `event` / `handler` change.
 *
 * @param event   The bpmn-js event name (e.g. `"selection.changed"`)
 * @param handler Callback invoked when the event fires
 */
export function useEventBus(event: string, handler: (e: unknown) => void): void {
  const modeler = useModeler();

  useEffect(() => {
    if (!modeler) return;

    const eventBus = getService(modeler, 'eventBus');
    eventBus.on(event, handler);

    return () => {
      eventBus.off(event, handler);
    };
  }, [modeler, event, handler]);
}
