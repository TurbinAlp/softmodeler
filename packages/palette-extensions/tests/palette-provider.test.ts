import { describe, it, expect, vi } from 'vitest';
import FlowablePaletteProvider from '../src/FlowablePaletteProvider.js';
import flowablePaletteModule from '../src/index.js';

describe('FlowablePaletteProvider', () => {
  function createProvider() {
    const create = { start: vi.fn() };
    const elementFactory = { createShape: vi.fn().mockReturnValue({ type: 'bpmn:ServiceTask' }) };
    const palette = { registerProvider: vi.fn() };
    const modeling = { updateProperties: vi.fn() };

    const provider = new FlowablePaletteProvider(create, elementFactory, palette, modeling);
    return { provider, create, elementFactory, palette, modeling };
  }

  it('registers itself with the palette at priority 600', () => {
    const { palette } = createProvider();
    expect(palette.registerProvider).toHaveBeenCalledWith(600, expect.any(FlowablePaletteProvider));
  });

  it('returns palette entries for all four Flowable task types', () => {
    const { provider } = createProvider();
    const entries = provider.getPaletteEntries();

    expect(Object.keys(entries)).toEqual([
      'create.flowable-http-task',
      'create.flowable-mail-task',
      'create.flowable-dmn-task',
      'create.flowable-camel-task',
    ]);
  });

  it('each entry has the correct shape', () => {
    const { provider } = createProvider();
    const entries = provider.getPaletteEntries();

    for (const [key, entry] of Object.entries(entries)) {
      expect(entry).toHaveProperty('group', 'flowable-tasks');
      expect(entry).toHaveProperty('className');
      expect(entry).toHaveProperty('title');
      expect(entry.action).toHaveProperty('click');
      expect(entry.action).toHaveProperty('dragstart');
      expect(typeof entry.action.click).toBe('function');
      expect(typeof entry.action.dragstart).toBe('function');
    }
  });

  it('HTTP task entry has correct title and className', () => {
    const { provider } = createProvider();
    const entries = provider.getPaletteEntries();
    const httpEntry = entries['create.flowable-http-task']!;

    expect(httpEntry.title).toBe('Create HTTP Task');
    expect(httpEntry.className).toBe('flowable-icon-http-task');
  });

  it('clicking an entry creates a ServiceTask shape and starts creation', () => {
    const { provider, create, elementFactory } = createProvider();
    const entries = provider.getPaletteEntries();
    const httpEntry = entries['create.flowable-http-task']!;

    const mockEvent = new Event('click');
    httpEntry.action.click(mockEvent);

    expect(elementFactory.createShape).toHaveBeenCalledWith({
      type: 'bpmn:ServiceTask',
      'flowable:type': 'http',
    });
    expect(create.start).toHaveBeenCalledWith(mockEvent, { type: 'bpmn:ServiceTask' });
  });
});

describe('flowablePaletteModule', () => {
  it('has the correct bpmn-js module shape', () => {
    expect(flowablePaletteModule).toHaveProperty('__init__');
    expect(flowablePaletteModule.__init__).toEqual([
      'flowablePaletteProvider',
      'flowableRenderer',
    ]);
  });

  it('registers FlowablePaletteProvider as a type', () => {
    const [kind, ctor] = flowablePaletteModule.flowablePaletteProvider;
    expect(kind).toBe('type');
    expect(ctor).toBe(FlowablePaletteProvider);
  });

  it('registers FlowableRenderer as a type', () => {
    const [kind, ctor] = flowablePaletteModule.flowableRenderer;
    expect(kind).toBe('type');
    expect(typeof ctor).toBe('function');
  });
});
