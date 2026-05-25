import type { PaletteEntry, FlowableTaskType, Create, ElementFactory, Palette, Modeling } from './types.js';

interface FlowableTaskConfig {
  type: FlowableTaskType;
  group: string;
  className: string;
  title: string;
}

const FLOWABLE_TASKS: FlowableTaskConfig[] = [
  {
    type: 'http',
    group: 'flowable-tasks',
    className: 'flowable-icon-http-task',
    title: 'Create HTTP Task',
  },
  {
    type: 'mail',
    group: 'flowable-tasks',
    className: 'flowable-icon-mail-task',
    title: 'Create Mail Task',
  },
  {
    type: 'dmn',
    group: 'flowable-tasks',
    className: 'flowable-icon-dmn-task',
    title: 'Create DMN Task',
  },
  {
    type: 'camel',
    group: 'flowable-tasks',
    className: 'flowable-icon-camel-task',
    title: 'Create Camel Task',
  },
];

export default class FlowablePaletteProvider {
  static $inject = ['create', 'elementFactory', 'palette', 'modeling'];

  private _create: Create;
  private _elementFactory: ElementFactory;
  private _modeling: Modeling;

  constructor(create: Create, elementFactory: ElementFactory, palette: Palette, modeling: Modeling) {
    this._create = create;
    this._elementFactory = elementFactory;
    this._modeling = modeling;

    palette.registerProvider(600, this);
  }

  getPaletteEntries(): Record<string, PaletteEntry> {
    const entries: Record<string, PaletteEntry> = {};

    for (const task of FLOWABLE_TASKS) {
      entries[`create.flowable-${task.type}-task`] = this._createEntry(task);
    }

    return entries;
  }

  private _createEntry(config: FlowableTaskConfig): PaletteEntry {
    const { _create: create, _elementFactory: elementFactory } = this;

    function createServiceTask(event: Event): void {
      const shape = elementFactory.createShape({
        type: 'bpmn:ServiceTask',
        'flowable:type': config.type,
      });
      create.start(event, shape);
    }

    return {
      group: config.group,
      className: config.className,
      title: config.title,
      action: {
        click: createServiceTask,
        dragstart: createServiceTask,
      },
    };
  }
}
