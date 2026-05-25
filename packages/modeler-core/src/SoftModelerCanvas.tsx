import { useEffect, useRef, useState } from 'react';
import Modeler from 'bpmn-js/lib/Modeler';
import { flowableModdleDescriptor } from '@softmodeler/flowable-moddle';
import { ModelerContext } from './context/ModelerContext.js';
import type { BpmnModeler, SoftModelerCanvasProps } from './types.js';

/**
 * Main React wrapper around bpmn-js.
 *
 * Creates a Modeler instance, attaches it to a container div, and provides
 * the instance via `ModelerContext` so that child components can use the
 * `use*` hooks exported from this package.
 *
 * React 18 StrictMode safe — uses a ref guard to prevent double-init on the
 * extra mount/unmount cycle that StrictMode performs in development.
 */
export function SoftModelerCanvas({
  initialXml,
  onChange,
  readOnly: _readOnly,
  className,
  children,
}: SoftModelerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modelerRef = useRef<BpmnModeler | null>(null);
  const initGuardRef = useRef(false);
  const [modeler, setModeler] = useState<BpmnModeler | null>(null);

  // Store latest onChange in a ref so the event handler always sees the current callback
  // without needing to re-subscribe.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    // StrictMode guard: skip if already initialised during this component's lifetime.
    if (initGuardRef.current) return;
    initGuardRef.current = true;

    const container = containerRef.current;
    if (!container) return;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const instance: BpmnModeler = new Modeler({
      container,
      moddleExtensions: {
        flowable: flowableModdleDescriptor,
      },
    });

    modelerRef.current = instance;
    setModeler(instance);

    // Import initial XML if provided
    if (initialXml) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      void (instance.importXML(initialXml) as Promise<unknown>).catch((err: unknown) => {
        console.error('[SoftModelerCanvas] Failed to import initial XML:', err);
      });
    }

    // Subscribe to command stack changes to fire onChange
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const eventBus = instance.get('eventBus');
    const handleChanged = () => {
      if (!onChangeRef.current) return;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      void (instance.saveXML({ format: true }) as Promise<{ xml: string }>).then(
        ({ xml }: { xml: string }) => {
          onChangeRef.current?.(xml);
        },
        (err: unknown) => {
          console.error('[SoftModelerCanvas] Failed to save XML:', err);
        },
      );
    };
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    eventBus.on('commandStack.changed', handleChanged);

    return () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      eventBus.off('commandStack.changed', handleChanged);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      instance.destroy();
      modelerRef.current = null;
      initGuardRef.current = false;
      setModeler(null);
    };
    // initialXml is intentionally read only on mount — changing it after mount is not supported.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ModelerContext.Provider value={modeler}>
      <div
        ref={containerRef}
        className={className}
        style={{ width: '100%', height: '100%' }}
      />
      {children}
    </ModelerContext.Provider>
  );
}
