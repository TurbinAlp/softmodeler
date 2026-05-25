/**
 * BPMN 2.0 standard notation SVG icons.
 * These match the visual shapes rendered by bpmn-js on the canvas.
 */

const S = 28; // viewBox size
const C = S / 2; // center
const R = 11; // outer radius for events
const Ri = 8.5; // inner radius for intermediate/boundary events

interface IconProps {
  size?: number;
  className?: string;
}

function svg(children: React.ReactNode, props: IconProps) {
  return (
    <svg
      width={props.size ?? 20}
      height={props.size ?? 20}
      viewBox={`0 0 ${S} ${S}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={props.className}
    >
      {children}
    </svg>
  );
}

// ─── Event markers (drawn inside event circles) ───

function TimerMarker() {
  return (
    <g>
      <circle cx={C} cy={C} r={5} stroke="currentColor" strokeWidth={1} fill="none" />
      <line x1={C} y1={C} x2={C} y2={C - 3.5} stroke="currentColor" strokeWidth={1} />
      <line x1={C} y1={C} x2={C + 2.5} y2={C} stroke="currentColor" strokeWidth={1} />
    </g>
  );
}

function MessageMarker({ filled = false }: { filled?: boolean }) {
  const w = 6;
  const h = 4;
  return (
    <g>
      <rect
        x={C - w}
        y={C - h}
        width={w * 2}
        height={h * 2}
        stroke="currentColor"
        strokeWidth={1}
        fill={filled ? "currentColor" : "none"}
      />
      <polyline
        points={`${C - w},${C - h} ${C},${C + 1} ${C + w},${C - h}`}
        stroke={filled ? "white" : "currentColor"}
        strokeWidth={1}
        fill="none"
      />
    </g>
  );
}

function SignalMarker({ filled = false }: { filled?: boolean }) {
  const h = 5;
  const w = 5;
  return (
    <polygon
      points={`${C},${C - h} ${C + w},${C + h} ${C - w},${C + h}`}
      stroke="currentColor"
      strokeWidth={1}
      fill={filled ? "currentColor" : "none"}
    />
  );
}

function ErrorMarker({ filled = false }: { filled?: boolean }) {
  return (
    <polyline
      points={`${C - 5},${C + 4} ${C - 2},${C - 2} ${C + 1},${C + 2} ${C + 5},${C - 4}`}
      stroke="currentColor"
      strokeWidth={1.5}
      fill={filled ? "currentColor" : "none"}
      strokeLinejoin="miter"
    />
  );
}

function EscalationMarker({ filled = false }: { filled?: boolean }) {
  return (
    <polygon
      points={`${C},${C - 5} ${C + 4},${C + 5} ${C},${C + 1} ${C - 4},${C + 5}`}
      stroke="currentColor"
      strokeWidth={1}
      fill={filled ? "currentColor" : "none"}
    />
  );
}

function TerminateMarker() {
  return <circle cx={C} cy={C} r={6} fill="currentColor" />;
}

// ─── Start Events ───

export function StartEventIcon(props: IconProps) {
  return svg(
    <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={1.5} fill="none" />,
    props,
  );
}

export function StartTimerEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <TimerMarker />
    </>,
    props,
  );
}

export function StartMessageEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <MessageMarker />
    </>,
    props,
  );
}

export function StartSignalEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <SignalMarker />
    </>,
    props,
  );
}

export function StartErrorEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <ErrorMarker />
    </>,
    props,
  );
}

// ─── Intermediate Events ───

function IntermediateCircles({ dashed = false }: { dashed?: boolean }) {
  return (
    <>
      <circle
        cx={C} cy={C} r={R}
        stroke="currentColor" strokeWidth={1.5} fill="none"
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <circle
        cx={C} cy={C} r={Ri}
        stroke="currentColor" strokeWidth={1} fill="none"
        strokeDasharray={dashed ? "4 3" : undefined}
      />
    </>
  );
}

export function IntermediateThrowEventIcon(props: IconProps) {
  return svg(<IntermediateCircles />, props);
}

export function IntermediateCatchTimerIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles />
      <TimerMarker />
    </>,
    props,
  );
}

export function IntermediateCatchMessageIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles />
      <MessageMarker />
    </>,
    props,
  );
}

export function IntermediateCatchSignalIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles />
      <SignalMarker />
    </>,
    props,
  );
}

export function IntermediateThrowMessageIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles />
      <MessageMarker filled />
    </>,
    props,
  );
}

export function IntermediateThrowSignalIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles />
      <SignalMarker filled />
    </>,
    props,
  );
}

// ─── Boundary Events (dashed double circle) ───

export function BoundaryTimerIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles dashed />
      <TimerMarker />
    </>,
    props,
  );
}

export function BoundaryMessageIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles dashed />
      <MessageMarker />
    </>,
    props,
  );
}

export function BoundaryErrorIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles dashed />
      <ErrorMarker />
    </>,
    props,
  );
}

export function BoundarySignalIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles dashed />
      <SignalMarker />
    </>,
    props,
  );
}

export function BoundaryEscalationIcon(props: IconProps) {
  return svg(
    <>
      <IntermediateCircles dashed />
      <EscalationMarker />
    </>,
    props,
  );
}

// ─── End Events (thick circle) ───

export function EndEventIcon(props: IconProps) {
  return svg(
    <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={3} fill="none" />,
    props,
  );
}

export function EndErrorEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={3} fill="none" />
      <ErrorMarker filled />
    </>,
    props,
  );
}

export function EndTerminateEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={3} fill="none" />
      <TerminateMarker />
    </>,
    props,
  );
}

export function EndMessageEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={3} fill="none" />
      <MessageMarker filled />
    </>,
    props,
  );
}

export function EndSignalEventIcon(props: IconProps) {
  return svg(
    <>
      <circle cx={C} cy={C} r={R} stroke="currentColor" strokeWidth={3} fill="none" />
      <SignalMarker filled />
    </>,
    props,
  );
}

// ─── Tasks (rounded rectangles with markers) ───

function TaskRect() {
  return (
    <rect
      x={2} y={5} width={24} height={18} rx={3}
      stroke="currentColor" strokeWidth={1.5} fill="none"
    />
  );
}

export function UserTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <circle cx={8} cy={11} r={2.5} stroke="currentColor" strokeWidth={1} fill="none" />
      <path d="M4,17 Q4,14 8,14 Q12,14 12,17" stroke="currentColor" strokeWidth={1} fill="none" />
    </>,
    props,
  );
}

export function ServiceTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <circle cx={8.5} cy={13.5} r={3} stroke="currentColor" strokeWidth={1} fill="none" />
      {/* gear teeth */}
      <line x1={8.5} y1={9.5} x2={8.5} y2={10.5} stroke="currentColor" strokeWidth={1} />
      <line x1={8.5} y1={16.5} x2={8.5} y2={17.5} stroke="currentColor" strokeWidth={1} />
      <line x1={4.5} y1={13.5} x2={5.5} y2={13.5} stroke="currentColor" strokeWidth={1} />
      <line x1={11.5} y1={13.5} x2={12.5} y2={13.5} stroke="currentColor" strokeWidth={1} />
    </>,
    props,
  );
}

export function ScriptTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <path d="M6,9 L6,19 Q9,17 6,15 Q9,13 6,11" stroke="currentColor" strokeWidth={1} fill="none" />
      <line x1={8} y1={11} x2={12} y2={11} stroke="currentColor" strokeWidth={0.8} />
      <line x1={8} y1={13} x2={11} y2={13} stroke="currentColor" strokeWidth={0.8} />
      <line x1={8} y1={15} x2={12} y2={15} stroke="currentColor" strokeWidth={0.8} />
    </>,
    props,
  );
}

export function SendTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <rect x={5} y={10} width={8} height={6} fill="currentColor" stroke="currentColor" strokeWidth={0.5} />
      <polyline points="5,10 9,14 13,10" stroke="white" strokeWidth={0.8} fill="none" />
    </>,
    props,
  );
}

export function ReceiveTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <rect x={5} y={10} width={8} height={6} fill="none" stroke="currentColor" strokeWidth={1} />
      <polyline points="5,10 9,14 13,10" stroke="currentColor" strokeWidth={0.8} fill="none" />
    </>,
    props,
  );
}

export function BusinessRuleTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <rect x={5} y={9} width={9} height={8} stroke="currentColor" strokeWidth={0.8} fill="none" />
      <line x1={5} y1={11.5} x2={14} y2={11.5} stroke="currentColor" strokeWidth={0.8} />
      <line x1={5} y1={14} x2={14} y2={14} stroke="currentColor" strokeWidth={0.8} />
      <line x1={8} y1={9} x2={8} y2={17} stroke="currentColor" strokeWidth={0.8} />
      <rect x={5} y={9} width={9} height={2.5} fill="currentColor" opacity={0.3} />
    </>,
    props,
  );
}

export function ManualTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <path d="M5,15 L7,13 L11,13 L11,11 L7,11 L5,13 Z" stroke="currentColor" strokeWidth={0.8} fill="none" />
      <path d="M11,11 L13,11 L13,15 L5,15" stroke="currentColor" strokeWidth={0.8} fill="none" />
    </>,
    props,
  );
}

// ─── Flowable Tasks (service task with type badge) ───

function FlowableTaskBase({ label }: { label: string }) {
  return (
    <>
      <TaskRect />
      <circle cx={8.5} cy={13.5} r={3} stroke="currentColor" strokeWidth={1} fill="none" />
      <text x={21} y={20} fontSize={6} fontWeight="bold" textAnchor="middle" fill="currentColor" opacity={0.6}>
        {label}
      </text>
    </>
  );
}

export function HttpTaskIcon(props: IconProps) {
  return svg(<FlowableTaskBase label="H" />, props);
}

export function MailTaskIcon(props: IconProps) {
  return svg(
    <>
      <TaskRect />
      <rect x={5} y={10} width={8} height={6} fill="none" stroke="currentColor" strokeWidth={1} />
      <polyline points="5,10 9,14 13,10" stroke="currentColor" strokeWidth={0.8} fill="none" />
      <text x={21} y={20} fontSize={6} fontWeight="bold" textAnchor="middle" fill="currentColor" opacity={0.6}>M</text>
    </>,
    props,
  );
}

export function DmnTaskIcon(props: IconProps) {
  return svg(<FlowableTaskBase label="D" />, props);
}

export function CamelTaskIcon(props: IconProps) {
  return svg(<FlowableTaskBase label="C" />, props);
}

// ─── Gateways (diamond shapes) ───

const GW = `${C},${C - R} ${C + R},${C} ${C},${C + R} ${C - R},${C}`;

export function ExclusiveGatewayIcon(props: IconProps) {
  return svg(
    <>
      <polygon points={GW} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <text x={C} y={C + 4} fontSize={12} fontWeight="bold" textAnchor="middle" fill="currentColor">X</text>
    </>,
    props,
  );
}

export function ParallelGatewayIcon(props: IconProps) {
  return svg(
    <>
      <polygon points={GW} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <text x={C} y={C + 5} fontSize={14} fontWeight="bold" textAnchor="middle" fill="currentColor">+</text>
    </>,
    props,
  );
}

export function InclusiveGatewayIcon(props: IconProps) {
  return svg(
    <>
      <polygon points={GW} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <circle cx={C} cy={C} r={4.5} stroke="currentColor" strokeWidth={2} fill="none" />
    </>,
    props,
  );
}

export function EventBasedGatewayIcon(props: IconProps) {
  return svg(
    <>
      <polygon points={GW} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <circle cx={C} cy={C} r={5.5} stroke="currentColor" strokeWidth={1} fill="none" />
      <circle cx={C} cy={C} r={4} stroke="currentColor" strokeWidth={1} fill="none" />
      <polygon
        points={`${C},${C - 3} ${C + 2.8},${C + 1.5} ${C - 2.8},${C + 1.5}`}
        stroke="currentColor" strokeWidth={0.8} fill="none"
      />
    </>,
    props,
  );
}

// ─── Sub-Processes ───

export function SubProcessExpandedIcon(props: IconProps) {
  return svg(
    <>
      <rect x={1} y={4} width={26} height={20} rx={3} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <rect x={10} y={20} width={8} height={4} rx={1} stroke="currentColor" strokeWidth={0.8} fill="none" />
      <line x1={C} y1={21} x2={C} y2={23} stroke="currentColor" strokeWidth={0.8} />
      <line x1={13} y1={22} x2={15} y2={22} stroke="currentColor" strokeWidth={0.8} />
    </>,
    props,
  );
}

export function SubProcessCollapsedIcon(props: IconProps) {
  return svg(
    <>
      <rect x={2} y={5} width={24} height={18} rx={3} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <rect x={10} y={17} width={8} height={4} rx={1} stroke="currentColor" strokeWidth={0.8} fill="none" />
      <line x1={C} y1={18} x2={C} y2={20} stroke="currentColor" strokeWidth={0.8} />
      <line x1={13} y1={19} x2={15} y2={19} stroke="currentColor" strokeWidth={0.8} />
    </>,
    props,
  );
}

export function CallActivityIcon(props: IconProps) {
  return svg(
    <rect x={2} y={5} width={24} height={18} rx={3} stroke="currentColor" strokeWidth={3} fill="none" />,
    props,
  );
}

// ─── Data ───

export function DataObjectIcon(props: IconProps) {
  return svg(
    <path
      d="M8,4 L20,4 L24,9 L24,24 L8,24 Z M20,4 L20,9 L24,9"
      stroke="currentColor" strokeWidth={1.5} fill="none"
    />,
    props,
  );
}

export function DataStoreIcon(props: IconProps) {
  return svg(
    <>
      <ellipse cx={C} cy={8} rx={10} ry={3} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <line x1={4} y1={8} x2={4} y2={22} stroke="currentColor" strokeWidth={1.5} />
      <line x1={24} y1={8} x2={24} y2={22} stroke="currentColor" strokeWidth={1.5} />
      <ellipse cx={C} cy={22} rx={10} ry={3} stroke="currentColor" strokeWidth={1.5} fill="none" />
    </>,
    props,
  );
}

// ─── Artifacts ───

export function TextAnnotationIcon(props: IconProps) {
  return svg(
    <>
      <path d="M8,4 L8,24" stroke="currentColor" strokeWidth={1.5} />
      <path d="M8,4 L22,4" stroke="currentColor" strokeWidth={1.5} />
      <line x1={10} y1={10} x2={22} y2={10} stroke="currentColor" strokeWidth={0.5} opacity={0.4} />
      <line x1={10} y1={14} x2={20} y2={14} stroke="currentColor" strokeWidth={0.5} opacity={0.4} />
      <line x1={10} y1={18} x2={21} y2={18} stroke="currentColor" strokeWidth={0.5} opacity={0.4} />
    </>,
    props,
  );
}

export function GroupIcon(props: IconProps) {
  return svg(
    <rect
      x={3} y={4} width={22} height={20} rx={4}
      stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 3" fill="none"
    />,
    props,
  );
}

// ─── Participants (Pool & Lane) ───

export function PoolIcon(props: IconProps) {
  return svg(
    <>
      <rect x={2} y={4} width={24} height={20} rx={2} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <line x1={8} y1={4} x2={8} y2={24} stroke="currentColor" strokeWidth={1.5} />
      <text x={5} y={16} fontSize={6} fontWeight="bold" fill="currentColor" textAnchor="middle" transform="rotate(-90, 5, 15)">P</text>
    </>,
    props,
  );
}

export function LaneIcon(props: IconProps) {
  return svg(
    <>
      <rect x={2} y={4} width={24} height={20} rx={2} stroke="currentColor" strokeWidth={1.5} fill="none" />
      <line x1={8} y1={4} x2={8} y2={24} stroke="currentColor" strokeWidth={1.5} />
      <line x1={8} y1={14} x2={26} y2={14} stroke="currentColor" strokeWidth={1} strokeDasharray="2 2" />
    </>,
    props,
  );
}
