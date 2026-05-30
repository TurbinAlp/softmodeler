import { useEffect, useRef, useState } from 'react';
import Modeler from 'bpmn-js/lib/Modeler';
import { flowableModdleDescriptor } from '@softmodeler/flowable-moddle';
import { flowableRendererModule } from './renderer/FlowableRenderer.js';
import { ModelerContext } from './context/ModelerContext.js';
import { getService } from './types.js';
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
    // StrictMode guard: in dev, React mounts → unmounts → remounts.
    // bpmn-js cannot survive destroy + re-create on the same container,
    // so we skip the first mount and only initialise on the second.
    if (initGuardRef.current) return;
    initGuardRef.current = true;

    const container = containerRef.current;
    if (!container) return;

    const instance: BpmnModeler = new Modeler({
      container,
      moddleExtensions: {
        flowable: flowableModdleDescriptor,
      },
      additionalModules: [
        flowableRendererModule,
      ],
    });

    modelerRef.current = instance;
    setModeler(instance);

    // Import initial XML if provided
    if (initialXml) {
      void instance.importXML(initialXml).catch((err: unknown) => {
        console.error('[SoftModelerCanvas] Failed to import initial XML:', err);
      });
    }

    // Subscribe to command stack changes to fire onChange
    const eventBus = getService(instance, 'eventBus');
    const handleChanged = () => {
      if (!onChangeRef.current) return;
      void instance.saveXML({ format: true }).then(
        ({ xml }) => {
          onChangeRef.current?.(xml);
        },
        (err: unknown) => {
          console.error('[SoftModelerCanvas] Failed to save XML:', err);
        },
      );
    };
    eventBus.on('commandStack.changed', handleChanged);

    // No cleanup — bpmn-js Modeler does not support destroy + re-create
    // on the same DOM container, and StrictMode would cause that.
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
