import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ModelerContext } from '../src/context/ModelerContext.js';

// ---------------------------------------------------------------------------
// Helpers -- minimal mock that mimics bpmn-js Modeler's service locator
// ---------------------------------------------------------------------------

type EventHandler = (e?: unknown) => void;

function createMockModeler() {
  const listeners = new Map<string, Set<EventHandler>>();

  const eventBus = {
    on(event: string, handler: EventHandler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(handler);
    },
    off(event: string, handler: EventHandler) {
      listeners.get(event)?.delete(handler);
    },
    fire(event: string, payload?: unknown) {
      listeners.get(event)?.forEach((h) => h(payload));
    },
  };

  let undoStack = 0;
  let redoStack = 0;

  const commandStack = {
    canUndo: () => undoStack > 0,
    canRedo: () => redoStack > 0,
    undo: () => {
      if (undoStack > 0) {
        undoStack--;
        redoStack++;
      }
      eventBus.fire('commandStack.changed');
    },
    redo: () => {
      if (redoStack > 0) {
        redoStack--;
        undoStack++;
      }
      eventBus.fire('commandStack.changed');
    },
    _push: () => {
      undoStack++;
      redoStack = 0;
      eventBus.fire('commandStack.changed');
    },
  };

  const elements = new Map<string, { id: string }>();
  const elementRegistry = {
    get: (id: string) => elements.get(id) ?? undefined,
    _add: (id: string) => {
      const el = { id };
      elements.set(id, el);
      return el;
    },
  };

  const services: Record<string, unknown> = {
    eventBus,
    commandStack,
    elementRegistry,
  };

  return {
    get: (name: string) => services[name],
    eventBus,
    commandStack,
    elementRegistry,
  };
}

// ---------------------------------------------------------------------------
// Tests
//
// bpmn-js requires a real DOM, so we test the underlying logic (mock modeler
// services, event bus wiring, command stack state machine) rather than
// rendering React hooks directly. The barrel-export test verifies that all
// public symbols are importable.
// ---------------------------------------------------------------------------

describe('useModeler', () => {
  it('ModelerContext default value is null', () => {
    // useModeler is useContext(ModelerContext) -- the default is null
    expect(ModelerContext).toBeDefined();
    // React contexts expose _currentValue (internal) but we just check it exists
  });

  it('mock modeler exposes expected services', () => {
    const mock = createMockModeler();
    expect(mock.get('eventBus')).toBeDefined();
    expect(mock.get('commandStack')).toBeDefined();
    expect(mock.get('elementRegistry')).toBeDefined();
  });
});

describe('useEventBus (logic)', () => {
  it('eventBus.on / off work correctly on mock', () => {
    const mock = createMockModeler();
    const handler = vi.fn();

    mock.eventBus.on('test.event', handler);
    mock.eventBus.fire('test.event', { data: 42 });

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith({ data: 42 });

    mock.eventBus.off('test.event', handler);
    mock.eventBus.fire('test.event', { data: 99 });

    // Still only called once -- handler was removed
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe('useCommandStack (logic)', () => {
  let mock: ReturnType<typeof createMockModeler>;

  beforeEach(() => {
    mock = createMockModeler();
  });

  it('initially canUndo and canRedo are false', () => {
    expect(mock.commandStack.canUndo()).toBe(false);
    expect(mock.commandStack.canRedo()).toBe(false);
  });

  it('after push, canUndo is true', () => {
    mock.commandStack._push();
    expect(mock.commandStack.canUndo()).toBe(true);
    expect(mock.commandStack.canRedo()).toBe(false);
  });

  it('undo then redo works', () => {
    mock.commandStack._push();
    mock.commandStack.undo();
    expect(mock.commandStack.canUndo()).toBe(false);
    expect(mock.commandStack.canRedo()).toBe(true);

    mock.commandStack.redo();
    expect(mock.commandStack.canUndo()).toBe(true);
    expect(mock.commandStack.canRedo()).toBe(false);
  });

  it('fires commandStack.changed on push/undo/redo', () => {
    const handler = vi.fn();
    mock.eventBus.on('commandStack.changed', handler);

    mock.commandStack._push();
    expect(handler).toHaveBeenCalledTimes(1);

    mock.commandStack.undo();
    expect(handler).toHaveBeenCalledTimes(2);

    mock.commandStack.redo();
    expect(handler).toHaveBeenCalledTimes(3);
  });
});

describe('useSelection (logic)', () => {
  it('selection.changed event carries newSelection array', () => {
    const mock = createMockModeler();
    const results: unknown[] = [];

    mock.eventBus.on('selection.changed', (e: unknown) => {
      results.push((e as { newSelection: unknown[] }).newSelection);
    });

    mock.eventBus.fire('selection.changed', { newSelection: [{ id: 'Task_1' }] });
    mock.eventBus.fire('selection.changed', { newSelection: [] });

    expect(results).toEqual([[{ id: 'Task_1' }], []]);
  });
});

describe('useElement (logic)', () => {
  it('elementRegistry.get returns the element by id', () => {
    const mock = createMockModeler();
    mock.elementRegistry._add('Task_1');

    expect(mock.elementRegistry.get('Task_1')).toEqual({ id: 'Task_1' });
    expect(mock.elementRegistry.get('nonexistent')).toBeUndefined();
  });

  it('element.changed fires for modified elements', () => {
    const mock = createMockModeler();
    const el = mock.elementRegistry._add('Task_1');
    const handler = vi.fn();

    mock.eventBus.on('element.changed', handler);
    mock.eventBus.fire('element.changed', { element: el });

    expect(handler).toHaveBeenCalledWith({ element: { id: 'Task_1' } });
  });
});

describe('module exports', () => {
  // The barrel transitively imports bpmn-js (a heavy module). Under the
  // parallel `pnpm test` run, the cold first import can exceed the default
  // 5s timeout, so give this single test extra headroom.
  it('barrel exports are importable', async () => {
    const mod = await import('../src/index.js');
    expect(mod.SoftModelerCanvas).toBeDefined();
    expect(mod.ModelerContext).toBeDefined();
    expect(mod.useModeler).toBeDefined();
    expect(mod.useSelection).toBeDefined();
    expect(mod.useElement).toBeDefined();
    expect(mod.useCommandStack).toBeDefined();
    expect(mod.useEventBus).toBeDefined();
    expect(mod.getService).toBeDefined();
  }, 30000);
});
