import { useCallback, useRef, useState } from "react";
import { useModeler } from "@softmodeler/modeler-core";
import {
  IconButton,
} from "@softmodeler/ui-kit";
import {
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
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
  // Participants
  PoolIcon,
} from "./bpmn-icons.js";

interface PaletteItem {
  id: string;
  label: string;
  icon: ReactNode;
  bpmnType: string;
  flowableType?: string;
  eventDefinitionType?: string;
  isExpanded?: boolean;
  isParticipant?: boolean;
}

interface PaletteGroup {
  id: string;
  label: string;
  items: PaletteItem[];
}

const I = 18; // icon size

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
    id: "participants",
    label: "Participants",
    items: [
      { id: "pool", label: "Pool", icon: <PoolIcon size={I} />, bpmnType: "bpmn:Participant", isParticipant: true },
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
      className="sm-palette-item"
      onMouseDown={(e) => onDragCreate(item, e)}
      title={item.label}
    >
      <span className="sm-palette-item-icon">{item.icon}</span>
      <span className="sm-palette-item-label">{item.label}</span>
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
    <div className="sm-palette-group">
      <button
        onClick={onToggle}
        className="sm-palette-group-header"
      >
        <span className="sm-palette-group-chevron">
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </span>
        <span className="sm-palette-group-label">{group.label}</span>
        <span className="sm-palette-group-count">{group.items.length}</span>
      </button>
      {expanded && (
        <div className="sm-palette-group-items">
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
  const [width, setWidth] = useState(230);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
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
      const create = modeler.get("create") as any;
      const elementFactory = modeler.get("elementFactory") as any;

      const attrs: Record<string, unknown> = { type: item.bpmnType };

      if (item.isExpanded !== undefined) {
        attrs["isExpanded"] = item.isExpanded;
      }

      if (item.eventDefinitionType) {
        attrs["eventDefinitionType"] = item.eventDefinitionType;
      }

      // Pool/Participant: create with proper size
      if (item.isParticipant) {
        const shape = elementFactory.createParticipantShape();
        create.start(event.nativeEvent, shape);
        return;
      }

      const shape = elementFactory.createShape(attrs);

      // Set flowable extension properties on the business object
      // (elementFactory doesn't pass these through automatically)
      if (item.flowableType) {
        shape.businessObject.set("flowable:type", item.flowableType);
      }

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
        const newWidth = Math.max(180, Math.min(400, resizeRef.current.startWidth + delta));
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
      <div className="sm-palette-collapsed">
        <IconButton
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(false)}
          tooltip="Show Palette"
        >
          <PanelLeftOpen size={16} style={{ color: "var(--color-slate-blue)" }} />
        </IconButton>
      </div>
    );
  }

  return (
    <div className="sm-palette-root" style={{ width }}>
      <div className="sm-palette-container">
        {/* Header */}
        <div className="sm-palette-header">
          <div className="sm-palette-title-row">
            <span className="sm-palette-title">Elements</span>
            <button
              className="sm-palette-close"
              onClick={() => setCollapsed(true)}
              title="Hide Palette"
            >
              <PanelLeftClose size={14} />
            </button>
          </div>

          {/* Search */}
          <div className={`sm-palette-search ${searchFocused ? "focused" : ""}`}>
            <Search size={13} className="sm-palette-search-icon" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="sm-palette-search-input"
            />
            {searchQuery && (
              <button
                className="sm-palette-search-clear"
                onClick={() => setSearchQuery("")}
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Groups - scrollable */}
        <div className="sm-palette-body">
          {filteredGroups.map((group) => (
            <PaletteGroupSection
              key={group.id}
              group={group}
              expanded={searchQuery.trim() ? true : expandedGroups.has(group.id)}
              onToggle={() => toggleGroup(group.id)}
              onDragCreate={handleDragCreate}
            />
          ))}
          {filteredGroups.length === 0 && (
            <div className="sm-palette-empty">
              <Search size={16} style={{ opacity: 0.3 }} />
              <span>No matches</span>
            </div>
          )}
        </div>
      </div>

      {/* Resize handle */}
      <div
        className="sm-palette-resize"
        onMouseDown={handleResizeStart}
      >
        <div className="sm-palette-resize-grip">
          <GripVertical size={10} />
        </div>
      </div>
    </div>
  );
}
