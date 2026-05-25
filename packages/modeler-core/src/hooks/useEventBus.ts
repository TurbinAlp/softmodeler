import { useEffect } from 'react';
import { useModeler } from './useModeler.js';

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

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const eventBus = modeler.get('eventBus');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    eventBus.on(event, handler);

    return () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      eventBus.off(event, handler);
    };
  }, [modeler, event, handler]);
}
