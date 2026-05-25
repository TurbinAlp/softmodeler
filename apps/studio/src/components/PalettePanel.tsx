import { useCallback, useRef, useState } from "react";
import { useModeler } from "@softmodeler/modeler-core";
import {
  IconButton,
  Separator,
} from "@softmodeler/ui-kit";
import {
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  GripVertical,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  // Start Events
  StartEventIcon,
  StartTimerEventIcon,
  StartMessageEventIcon,
  StartSignalEventIcon,
  StartErrorEventIcon,
  // Intermediate Events
  IntermediateThrowEventIcon,
  IntermediateCatchTimerIcon,
  IntermediateCatchMessageIcon,
  IntermediateCatchSignalIcon,
  IntermediateThrowMessageIcon,
  IntermediateThrowSignalIcon,
  // Boundary Events
  BoundaryTimerIcon,
  BoundaryMessageIcon,
  BoundaryErrorIcon,
  BoundarySignalIcon,
  BoundaryEscalationIcon,
  // End Events
  EndEventIcon,
  EndErrorEventIcon,
  EndTerminateEventIcon,
  EndMessageEventIcon,
  EndSignalEventIcon,
  // Tasks
  UserTaskIcon,
  ServiceTaskIcon,
  ScriptTaskIcon,
  SendTaskIcon,
  ReceiveTaskIcon,
  BusinessRuleTaskIcon,
  ManualTaskIcon,
  // Flowable Tasks
  HttpTaskIcon,
  MailTaskIcon,
  DmnTaskIcon,
  CamelTaskIcon,
  // Gateways
  ExclusiveGatewayIcon,
  ParallelGatewayIcon,
  InclusiveGatewayIcon,
  EventBasedGatewayIcon,
  // Sub-Processes
  SubProcessExpandedIcon,
  SubProcessCollapsedIcon,
  CallActivityIcon,
  // Data
  DataObjectIcon,
  DataStoreIcon,
  // Artifacts
  TextAnnotationIcon,
  GroupIcon,
} from "./bpmn-icons.js";

interface PaletteItem {
  id: string;
  label: string;
  icon: ReactNode;
  bpmnType: string;
  flowableType?: string;
  eventDefinitionType?: string;
  isExpanded?: boolean;
}

interface PaletteGroup {
  id: string;
  label: string;
  items: PaletteItem[];
}

const I = 20; // icon size

const PALETTE_GROUPS: PaletteGroup[] = [
  {
    id: "events-start",
    label: "Start Events",
    items: [
      { id: "start-event", label: "Start Event", icon: <StartEventIcon size={I} />, bpmnType: "bpmn:StartEvent" },
      { id: "start-timer", label: "Timer Start", icon: <StartTimerEventIcon size={I} />, bpmnType: "bpmn:StartEvent", eventDefinitionType: "bpmn:TimerEventDefinition" },
      { id: "start-message", label: "Message Start", icon: <StartMessageEventIcon size={I} />, bpmnType: "bpmn:StartEvent", eventDefinitionType: "bpmn:MessageEventDefinition" },
      { id: "start-signal", label: "Signal Start", icon: <StartSignalEventIcon size={I} />, bpmnType: "bpmn:StartEvent", eventDefinitionType: "bpmn:SignalEventDefinition" },
      { id: "start-error", label: "Error Start", icon: <StartErrorEventIcon size={I} />, bpmnType: "bpmn:StartEvent", eventDefinitionType: "bpmn:ErrorEventDefinition" },
    ],
  },
  {
    id: "events-intermediate",
    label: "Intermediate Events",
    items: [
      { id: "intermediate-throw", label: "Intermediate Throw", icon: <IntermediateThrowEventIcon size={I} />, bpmnType: "bpmn:IntermediateThrowEvent" },
      { id: "intermediate-catch-timer", label: "Timer Catch", icon: <IntermediateCatchTimerIcon size={I} />, bpmnType: "bpmn:IntermediateCatchEvent", eventDefinitionType: "bpmn:TimerEventDefinition" },
      { id: "intermediate-catch-message", label: "Message Catch", icon: <IntermediateCatchMessageIcon size={I} />, bpmnType: "bpmn:IntermediateCatchEvent", eventDefinitionType: "bpmn:MessageEventDefinition" },
      { id: "intermediate-catch-signal", label: "Signal Catch", icon: <IntermediateCatchSignalIcon size={I} />, bpmnType: "bpmn:IntermediateCatchEvent", eventDefinitionType: "bpmn:SignalEventDefinition" },
      { id: "intermediate-throw-message", label: "Message Throw", icon: <IntermediateThrowMessageIcon size={I} />, bpmnType: "bpmn:IntermediateThrowEvent", eventDefinitionType: "bpmn:MessageEventDefinition" },
      { id: "intermediate-throw-signal", label: "Signal Throw", icon: <IntermediateThrowSignalIcon size={I} />, bpmnType: "bpmn:IntermediateThrowEvent", eventDefinitionType: "bpmn:SignalEventDefinition" },
    ],
  },
  {
    id: "events-boundary",
    label: "Boundary Events",
    items: [
      { id: "boundary-timer", label: "Timer Boundary", icon: <BoundaryTimerIcon size={I} />, bpmnType: "bpmn:BoundaryEvent", eventDefinitionType: "bpmn:TimerEventDefinition" },
      { id: "boundary-message", label: "Message Boundary", icon: <BoundaryMessageIcon size={I} />, bpmnType: "bpmn:BoundaryEvent", eventDefinitionType: "bpmn:MessageEventDefinition" },
      { id: "boundary-error", label: "Error Boundary", icon: <BoundaryErrorIcon size={I} />, bpmnType: "bpmn:BoundaryEvent", eventDefinitionType: "bpmn:ErrorEventDefinition" },
      { id: "boundary-signal", label: "Signal Boundary", icon: <BoundarySignalIcon size={I} />, bpmnType: "bpmn:BoundaryEvent", eventDefinitionType: "bpmn:SignalEventDefinition" },
      { id: "boundary-escalation", label: "Escalation Boundary", icon: <BoundaryEscalationIcon size={I} />, bpmnType: "bpmn:BoundaryEvent", eventDefinitionType: "bpmn:EscalationEventDefinition" },
    ],
  },
  {
    id: "events-end",
    label: "End Events",
    items: [
      { id: "end-event", label: "End Event", icon: <EndEventIcon size={I} />, bpmnType: "bpmn:EndEvent" },
      { id: "end-error", label: "Error End", icon: <EndErrorEventIcon size={I} />, bpmnType: "bpmn:EndEvent", eventDefinitionType: "bpmn:ErrorEventDefinition" },
      { id: "end-terminate", label: "Terminate End", icon: <EndTerminateEventIcon size={I} />, bpmnType: "bpmn:EndEvent", eventDefinitionType: "bpmn:TerminateEventDefinition" },
      { id: "end-message", label: "Message End", icon: <EndMessageEventIcon size={I} />, bpmnType: "bpmn:EndEvent", eventDefinitionType: "bpmn:MessageEventDefinition" },
      { id: "end-signal", label: "Signal End", icon: <EndSignalEventIcon size={I} />, bpmnType: "bpmn:EndEvent", eventDefinitionType: "bpmn:SignalEventDefinition" },
    ],
  },
  {
    id: "tasks",
    label: "Tasks",
    items: [
      { id: "user-task", label: "User Task", icon: <UserTaskIcon size={I} />, bpmnType: "bpmn:UserTask" },
      { id: "service-task", label: "Service Task", icon: <ServiceTaskIcon size={I} />, bpmnType: "bpmn:ServiceTask" },
      { id: "script-task", label: "Script Task", icon: <ScriptTaskIcon size={I} />, bpmnType: "bpmn:ScriptTask" },
      { id: "send-task", label: "Send Task", icon: <SendTaskIcon size={I} />, bpmnType: "bpmn:SendTask" },
      { id: "receive-task", label: "Receive Task", icon: <ReceiveTaskIcon size={I} />, bpmnType: "bpmn:ReceiveTask" },
      { id: "business-rule-task", label: "Business Rule Task", icon: <BusinessRuleTaskIcon size={I} />, bpmnType: "bpmn:BusinessRuleTask" },
      { id: "manual-task", label: "Manual Task", icon: <ManualTaskIcon size={I} />, bpmnType: "bpmn:ManualTask" },
    ],
  },
  {
    id: "flowable-tasks",
    label: "Flowable Tasks",
    items: [
      { id: "http-task", label: "HTTP Task", icon: <HttpTaskIcon size={I} />, bpmnType: "bpmn:ServiceTask", flowableType: "http" },
      { id: "mail-task", label: "Mail Task", icon: <MailTaskIcon size={I} />, bpmnType: "bpmn:ServiceTask", flowableType: "mail" },
      { id: "dmn-task", label: "DMN Task", icon: <DmnTaskIcon size={I} />, bpmnType: "bpmn:ServiceTask", flowableType: "dmn" },
      { id: "camel-task", label: "Camel Task", icon: <CamelTaskIcon size={I} />, bpmnType: "bpmn:ServiceTask", flowableType: "camel" },
    ],
  },
  {
    id: "gateways",
    label: "Gateways",
    items: [
      { id: "exclusive-gw", label: "Exclusive Gateway", icon: <ExclusiveGatewayIcon size={I} />, bpmnType: "bpmn:ExclusiveGateway" },
      { id: "parallel-gw", label: "Parallel Gateway", icon: <ParallelGatewayIcon size={I} />, bpmnType: "bpmn:ParallelGateway" },
      { id: "inclusive-gw", label: "Inclusive Gateway", icon: <InclusiveGatewayIcon size={I} />, bpmnType: "bpmn:InclusiveGateway" },
      { id: "event-based-gw", label: "Event-based Gateway", icon: <EventBasedGatewayIcon size={I} />, bpmnType: "bpmn:EventBasedGateway" },
    ],
  },
  {
    id: "subprocesses",
    label: "Sub-Processes",
    items: [
      { id: "subprocess-expanded", label: "Sub-Process (expanded)", icon: <SubProcessExpandedIcon size={I} />, bpmnType: "bpmn:SubProcess", isExpanded: true },
      { id: "subprocess-collapsed", label: "Sub-Process (collapsed)", icon: <SubProcessCollapsedIcon size={I} />, bpmnType: "bpmn:SubProcess", isExpanded: false },
      { id: "call-activity", label: "Call Activity", icon: <CallActivityIcon size={I} />, bpmnType: "bpmn:CallActivity" },
    ],
  },
  {
    id: "data",
    label: "Data",
    items: [
      { id: "data-object", label: "Data Object", icon: <DataObjectIcon size={I} />, bpmnType: "bpmn:DataObjectReference" },
      { id: "data-store", label: "Data Store", icon: <DataStoreIcon size={I} />, bpmnType: "bpmn:DataStoreReference" },
    ],
  },
  {
    id: "artifacts",
    label: "Artifacts",
    items: [
      { id: "text-annotation", label: "Text Annotation", icon: <TextAnnotationIcon size={I} />, bpmnType: "bpmn:TextAnnotation" },
      { id: "group", label: "Group", icon: <GroupIcon size={I} />, bpmnType: "bpmn:Group" },
    ],
  },
];

function PaletteItemRow({ item, onDragCreate }: { item: PaletteItem; onDragCreate: (item: PaletteItem, event: React.MouseEvent) => void }) {
  return (
    <button
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-gray-700 hover:bg-slate-blue-faint hover:text-slate-blue transition-colors cursor-grab active:cursor-grabbing"
      onMouseDown={(e) => onDragCreate(item, e)}
      title={item.label}
    >
      <span className="shrink-0 text-gray-600">{item.icon}</span>
      <span className="truncate">{item.label}</span>
    </button>
  );
}

function PaletteGroupSection({
  group,
  expanded,
  onToggle,
  onDragCreate,
}: {
  group: PaletteGroup;
  expanded: boolean;
  onToggle: () => void;
  onDragCreate: (item: PaletteItem, event: React.MouseEvent) => void;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-gray-500 hover:text-slate-blue hover:bg-gray-50 transition-colors"
      >
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span>{group.label}</span>
        <span className="ml-auto text-[10px] text-gray-400">{group.items.length}</span>
      </button>
      {expanded && (
        <div className="pb-1">
          {group.items.map((item) => (
            <PaletteItemRow key={item.id} item={item} onDragCreate={onDragCreate} />
          ))}
        </div>
      )}
    </div>
  );
}

export function PalettePanel() {
  const modeler = useModeler();
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(),
  );
  const [width, setWidth] = useState(220);
  const [searchQuery, setSearchQuery] = useState("");
  const resizeRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const toggleGroup = useCallback((groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

  const handleDragCreate = useCallback(
    (item: PaletteItem, event: React.MouseEvent) => {
      if (!modeler) return;
      const create = modeler.get("create");
      const elementFactory = modeler.get("elementFactory");

      const attrs: Record<string, unknown> = { type: item.bpmnType };

      if (item.flowableType) {
        attrs["flowable:type"] = item.flowableType;
      }

      if (item.isExpanded !== undefined) {
        attrs["isExpanded"] = item.isExpanded;
      }

      if (item.eventDefinitionType) {
        attrs["eventDefinitionType"] = item.eventDefinitionType;
      }

      const shape = elementFactory.createShape(attrs);
      create.start(event.nativeEvent, shape);
    },
    [modeler],
  );

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      resizeRef.current = { startX: e.clientX, startWidth: width };

      const handleMouseMove = (ev: MouseEvent) => {
        if (!resizeRef.current) return;
        const delta = ev.clientX - resizeRef.current.startX;
        const newWidth = Math.max(160, Math.min(400, resizeRef.current.startWidth + delta));
        setWidth(newWidth);
      };

      const handleMouseUp = () => {
        resizeRef.current = null;
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [width],
  );

  const filteredGroups = searchQuery.trim()
    ? PALETTE_GROUPS.map((g) => ({
        ...g,
        items: g.items.filter((item) =>
          item.label.toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      })).filter((g) => g.items.length > 0)
    : PALETTE_GROUPS;

  if (collapsed) {
    return (
      <div className="flex flex-col items-center bg-white border-r border-gray-200 py-2 w-10 shrink-0">
        <IconButton
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(false)}
          tooltip="Show Palette"
        >
          <PanelLeftOpen size={16} />
        </IconButton>
      </div>
    );
  }

  return (
    <div className="relative flex h-full shrink-0" style={{ width }}>
      <div className="flex h-full w-full flex-col border-r border-gray-200 bg-white overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-2 py-1.5 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Palette
          </span>
          <IconButton
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(true)}
            tooltip="Hide Palette"
          >
            <PanelLeftClose size={14} />
          </IconButton>
        </div>

        {/* Search */}
        <div className="border-b border-gray-200 px-2 py-1.5 shrink-0">
          <input
            type="text"
            placeholder="Search elements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-700 placeholder:text-gray-400 focus:border-slate-blue focus:outline-none focus:ring-1 focus:ring-slate-blue"
          />
        </div>

        {/* Groups - scrollable */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="py-1">
            {filteredGroups.map((group, idx) => (
              <div key={group.id}>
                {idx > 0 && <Separator className="my-1" />}
                <PaletteGroupSection
                  group={group}
                  expanded={searchQuery.trim() ? true : expandedGroups.has(group.id)}
                  onToggle={() => toggleGroup(group.id)}
                  onDragCreate={handleDragCreate}
                />
              </div>
            ))}
            {filteredGroups.length === 0 && (
              <div className="px-3 py-4 text-center text-xs text-gray-400">
                No elements found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Resize handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-slate-blue/20 active:bg-slate-blue/30 z-10"
        onMouseDown={handleResizeStart}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2">
          <GripVertical size={10} className="text-gray-300" />
        </div>
      </div>
    </div>
  );
}
