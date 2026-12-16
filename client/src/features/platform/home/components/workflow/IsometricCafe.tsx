import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { WorkflowZone } from "../../data/workflow";

const S = 20;
const OX = 300;
const OY = 72;
const ISO_W = 660;
const ISO_H = 450;

function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * S * 0.866 + OX, (x + y) * S * 0.5 - z * S + OY];
}

const pts = (list: [number, number, number][]) => list.map(([x, y, z]) => iso(x, y, z).join(",")).join(" ");

interface BoxProps {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  top: string;
  left: string;
  right: string;
}

function Box({ x, y, w, d, h, z = 0, top, left, right }: BoxProps) {
  const t = z + h;
  return (
    <g>
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]])} fill={left} />
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]])} fill={right} />
      <polygon points={pts([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={top} />
    </g>
  );
}

function Table({ x, y, qr }: { x: number; y: number; qr?: boolean }) {
  const [cx, cy] = iso(x, y, 0.8);
  const [lx, ly] = iso(x, y, 0);
  const chairs: [number, number][] = [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]];
  return (
    <g>
      <ellipse cx={lx} cy={ly} rx={22} ry={11} fill="#0f172a" opacity="0.08" />
      {chairs.slice(0, 2).map(([dx, dy], i) => (
        <Box key={i} x={x + dx - 0.35} y={y + dy - 0.35} w={0.7} d={0.7} h={0.45} top="#b08968" left="#7f5539" right="#9c6644" />
      ))}
      <rect x={lx - 1.5} y={cy} width={3} height={ly - cy} fill="#6b4f3a" />
      <ellipse cx={cx} cy={cy + 2} rx={20} ry={10} fill="#a47148" />
      <ellipse cx={cx} cy={cy} rx={20} ry={10} fill="#e6ccb2" />
      {qr ? (
        <g>
          <rect x={cx - 4} y={cy - 14} width={8} height={11} rx={1} fill="#0f172a" />
          <rect x={cx - 2.5} y={cy - 12.5} width={5} height={5} fill="#fff" />
        </g>
      ) : (
        <g>
          <rect x={cx - 7} y={cy - 6} width={4} height={6} rx={1} fill="#fff" />
          <rect x={cx + 3} y={cy - 5} width={4} height={5} rx={1} fill="#047857" />
        </g>
      )}
      {chairs.slice(2).map(([dx, dy], i) => (
        <Box key={i} x={x + dx - 0.35} y={y + dy - 0.35} w={0.7} d={0.7} h={0.45} top="#b08968" left="#7f5539" right="#9c6644" />
      ))}
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  const [cx, cy] = iso(x, y, 0);
  return (
    <g>
      <rect x={cx - 5} y={cy - 10} width={10} height={10} rx={2} fill="#c08552" />
      <circle cx={cx} cy={cy - 20} r={10} fill="#4d7c0f" />
      <circle cx={cx - 6} cy={cy - 16} r={7} fill="#65a30d" />
      <circle cx={cx + 6} cy={cy - 24} r={6} fill="#84cc16" />
    </g>
  );
}

function Person({ x, y, color }: { x: number; y: number; color: string }) {
  const [cx, cy] = iso(x, y, 0);
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={7} ry={3.5} fill="#0f172a" opacity="0.12" />
      <rect x={cx - 5} y={cy - 22} width={10} height={20} rx={5} fill={color} />
      <circle cx={cx} cy={cy - 27} r={5} fill="#f1c9a5" />
    </g>
  );
}

function Label({ x, y, z, children }: { x: number; y: number; z: number; children: ReactNode }) {
  const [cx, cy] = iso(x, y, z);
  return (
    <text x={cx} y={cy} textAnchor="middle" className="fill-coffee text-[9px] font-semibold tracking-wide uppercase">
      {children}
    </text>
  );
}

export function IsometricCafe() {
  return (
    <svg viewBox={`0 0 ${ISO_W} ${ISO_H}`} className="size-full" role="img" aria-label="Sơ đồ không gian quán cà phê minh họa các khu vực vận hành">
      <defs>
        <pattern id="tiles" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#faf6f0" />
          <path d="M16 0H0V16" fill="none" stroke="#efe6d8" strokeWidth="1" />
        </pattern>
      </defs>
      {/* walls */}
      <polygon points={pts([[0, 0, 0], [20, 0, 0], [20, 0, 3], [0, 0, 3]])} fill="#efe6d8" />
      <polygon points={pts([[0, 0, 0], [0, 15, 0], [0, 15, 3], [0, 0, 3]])} fill="#e3d5c1" />
      <polygon points={pts([[6, 0, 1.6], [10, 0, 1.6], [10, 0, 2.6], [6, 0, 2.6]])} fill="#3e2a1e" />
      <polygon points={pts([[12, 0, 1.2], [16, 0, 1.2], [16, 0, 2.6], [12, 0, 2.6]])} fill="#bfdbfe" opacity="0.8" />
      {/* floor */}
      <polygon points={pts([[0, 0, 0], [20, 0, 0], [20, 15, 0], [0, 15, 0]])} fill="#faf6f0" stroke="#e7dccb" />
      <polygon points={pts([[0, 10.6, 0.01], [3.6, 10.6, 0.01], [3.6, 15, 0.01], [0, 15, 0.01]])} fill="#e2e8f0" />
      <polygon points={pts([[16.4, 0, 0.01], [20, 0, 0.01], [20, 3.4, 0.01], [16.4, 3.4, 0.01]])} fill="#ecfdf5" />
      <polygon points={pts([[9.5, 14, 0.01], [12.5, 14, 0.01], [12.5, 15, 0.01], [9.5, 15, 0.01]])} fill="#065f46" />

      {/* owner desk */}
      <Box x={17} y={0.6} w={2.4} d={1.4} h={1} top="#f8fafc" left="#cbd5e1" right="#e2e8f0" />
      <Box x={18} y={0.9} w={0.9} d={0.1} h={0.7} z={1} top="#334155" left="#0f172a" right="#1e293b" />

      {/* menu board + main counter */}
      <Box x={2} y={2} w={8.5} d={1.6} h={1.1} top="#d6b38c" left="#8b5e3c" right="#a47148" />
      <Box x={4.4} y={2.3} w={0.9} d={0.15} h={0.6} z={1.1} top="#1e293b" left="#0f172a" right="#334155" />
      <Box x={7} y={2.3} w={0.9} d={0.15} h={0.6} z={1.1} top="#1e293b" left="#0f172a" right="#334155" />
      <Box x={8.9} y={2.5} w={0.6} d={0.5} h={0.25} z={1.1} top="#f8fafc" left="#94a3b8" right="#cbd5e1" />

      <Plant x={0.8} y={0.8} />
      <Person x={6} y={1.2} color="#047857" />

      {/* qr table near window */}
      <Table x={15} y={3} qr />

      {/* bar */}
      <Box x={0.6} y={4.6} w={1.8} d={5} h={1.1} top="#d6b38c" left="#8b5e3c" right="#a47148" />
      <Box x={0.8} y={5.2} w={1.2} d={1.2} h={0.8} z={1.1} top="#94a3b8" left="#475569" right="#64748b" />
      <Box x={0.9} y={7.6} w={1} d={0.8} h={0.5} z={1.1} top="#cbd5e1" left="#64748b" right="#94a3b8" />
      <Person x={0.3} y={8.8} color="#6f4e37" />

      {/* pickup counter */}
      <Box x={4} y={6} w={2.6} d={1} h={1.1} top="#f1e3cf" left="#b08968" right="#c9a27e" />
      <Box x={4.4} y={6.2} w={0.4} d={0.4} h={0.5} z={1.1} top="#fef3c7" left="#d97706" right="#f59e0b" />
      <Box x={5.2} y={6.2} w={0.4} d={0.4} h={0.5} z={1.1} top="#ecfdf5" left="#047857" right="#10b981" />

      {/* storage shelves */}
      <Box x={0.2} y={11} w={0.9} d={3.6} h={2.2} top="#cbd5e1" left="#64748b" right="#94a3b8" />
      <Box x={1.8} y={13.4} w={0.8} d={0.8} h={0.7} top="#d6b38c" left="#8b5e3c" right="#a47148" />
      <Box x={2.2} y={11.6} w={0.7} d={0.7} h={0.5} top="#e6ccb2" left="#9c6644" right="#b08968" />

      <Person x={8.2} y={4.4} color="#2563eb" />

      <Table x={12.5} y={8} />
      <Table x={16.5} y={8} />
      <Table x={12.5} y={11.6} />
      <Table x={16.5} y={11.6} />

      <Person x={11} y={13.4} color="#be185d" />
      <Plant x={19.3} y={14.3} />
      <Plant x={8} y={14.2} />

      <Label x={6} y={2} z={2.5}>Quầy order</Label>
      <Label x={0.6} y={6.5} z={2.6}>Pha chế</Label>
      <Label x={0.6} y={12.6} z={3}>Kho</Label>
      <Label x={18} y={0.6} z={2.6}>Văn phòng</Label>
    </svg>
  );
}

interface HotspotLayerProps {
  zones: WorkflowZone[];
  active: number;
  onSelect: (id: number) => void;
}

export function HotspotLayer({ zones, active, onSelect }: HotspotLayerProps) {
  return (
    <>
      {zones.map((z) => {
        const [sx, sy] = iso(...z.at);
        const isActive = z.id === active;
        return (
          <button
            key={z.id}
            type="button"
            onClick={() => onSelect(z.id)}
            aria-label={`${z.id}. ${z.title}`}
            aria-pressed={isActive}
            className={cn(
              "absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-bold ring-2 ring-white transition-all sm:size-8",
              isActive ? "z-10 scale-110 bg-brand text-white shadow-lg animate-pulse-ring" : "bg-white text-brand shadow-md hover:scale-110 hover:bg-brand-light",
            )}
            style={{ left: `${(sx / ISO_W) * 100}%`, top: `${(sy / ISO_H) * 100}%` }}
          >
            {z.id}
          </button>
        );
      })}
    </>
  );
}
