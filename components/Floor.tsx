"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Car from "./Car";
import { bayName, PER_FLOOR } from "@/lib/bays";

export interface Bay { name: string; car: number; held: boolean; sensor?: string }
interface Props { bays: Bay[]; pick: string | null; onPick: (bay: string | null) => void; floor: number; label: string }

// The car park from above. Drag your car into an empty bay, or press one.
export default function Floor({ bays, pick, onPick, floor, label }: Props) {
  const [tall, setTall] = useState(false), [pos, setPos] = useState<[number, number, number] | null>(null), [drag, setDrag] = useState(false), svg = useRef<SVGSVGElement>(null), from = useRef<[number, number]>([0, 0]), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { const m = matchMedia("(max-width: 900px)"), f = () => setTall(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const W = tall ? 620 : 1200, H = tall ? 1260 : 690, gate: [number, number, number] = tall ? [310, 120, 180] : [92, 345, 90];
  const spot = useMemo(() => Array.from({ length: PER_FLOOR }, (_, i) => { const row = i >= 12 ? 1 : 0, n = i % 12; return tall ? { x: row ? 420 : 0, y: 24 + n * 88, w: 200, h: 88, cx: row ? 524 : 96, cy: 68 + n * 88, r: row ? 90 : -90 } : { x: 60 + n * 90, y: row ? 470 : 0, w: 90, h: 220, cx: 105 + n * 90, cy: row ? 590 : 100, r: row ? 180 : 0 }; }), [tall]);
  const at = (name: string | null) => (name ? spot[bays.findIndex((b) => b.name === name)] : undefined);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const park = (i: number) => {
    clearTimeout(timer.current); const s = spot[i];
    if (calm()) { setPos(null); return onPick(bays[i].name); }
    onPick(null); setPos(tall ? [310, s.cy, 180] : [s.cx, 345, 90]); timer.current = setTimeout(() => { setPos(null); onPick(bays[i].name); }, 620);
  };
  useEffect(() => { if (!pick) { clearTimeout(timer.current); setPos(null); } }, [bays, tall]); // eslint-disable-line
  const point = (e: React.PointerEvent): [number, number] => { const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  const s = at(pick), [x, y, r] = pos ?? (s ? [s.cx, s.cy, s.r] : gate);
  const over = drag ? spot.findIndex((b, i) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h && !bays[i].car && !bays[i].held) : -1;
  return (
    <svg ref={svg} className="floor" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${label}, floor ${floor + 1}. Choose an empty bay.`}>
      <rect width={W} height={H} fill="var(--floor)" />
      <g className="paint" aria-hidden="true">
        {tall ? <><path d="M310 480V580M290 555L310 585L330 555M310 860V960M290 935L310 965L330 935" /><text x="310" y="380" textAnchor="middle" fontSize="150">{floor + 1}</text></>
          : <><path d="M300 345H420M395 322L425 345L395 368M760 345H880M855 322L885 345L855 368" /><text x="590" y="408" textAnchor="middle" fontSize="180">{floor + 1}</text></>}
      </g>
      {spot.map((b, i) => { const v = bays[i], open = !v.car && !v.held, on = over === i || pick === v.name; return (
        <g key={v.name} className={`bay${open ? " open" : ""}${on ? " on" : ""}`} {...(open ? { role: "button", tabIndex: 0, "aria-pressed": pick === v.name, "aria-label": `Bay ${v.name}, free${v.sensor ? ", live sensor" : ""}`, onClick: () => park(i), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); park(i); } } } : { "aria-hidden": true })}>
          <rect x={b.x + 4} y={b.y} width={b.w - 8} height={b.h} className="fill" /><path className="mark" d={tall ? `M${i < 12 ? 0 : W} ${b.y}h${i < 12 ? b.w : -b.w}M${i < 12 ? 0 : W} ${b.y + b.h}h${i < 12 ? b.w : -b.w}` : `M${b.x} ${i < 12 ? 0 : H}v${i < 12 ? b.h : -b.h}M${b.x + b.w} ${i < 12 ? 0 : H}v${i < 12 ? b.h : -b.h}`} />
          <text x={tall ? (i < 12 ? 176 : 444) : b.cx} y={tall ? b.cy + 10 : i < 12 ? 207 : 507} textAnchor="middle" fontSize={tall ? 30 : 34}>{v.name}</text>
          {v.sensor && <circle cx={tall ? 176 : b.cx + 30} cy={tall ? b.cy - 26 : 18} r="8" className={v.car ? "red" : "green"} />}
          {v.car ? <g transform={`translate(${b.cx} ${b.cy}) rotate(${b.r + (v.car % 3 === 0 ? 180 : 0)}) scale(${tall ? .58 : 1.02})`}><Car paint={v.car + 1} /></g> : v.held && <path className="held" d={`M${b.cx - 24} ${b.cy - 24}l48 48m0 -48l-48 48`} />}
        </g>); })}
      <g className={`mine${drag ? " drag" : ""}`} style={{ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${tall ? (drag ? .72 : .62) : drag ? 1.12 : 1.02})` }}
        onPointerDown={(e) => { clearTimeout(timer.current); e.currentTarget.setPointerCapture(e.pointerId); const p = point(e); from.current = [x - p[0], y - p[1]]; onPick(null); setPos([x, y, r]); setDrag(true); }}
        onPointerMove={(e) => { if (!drag) return; const p = point(e), nx = p[0] + from.current[0], ny = p[1] + from.current[1], dx = nx - x, dy = ny - y; const want = Math.hypot(dx, dy) > 2.5 ? (Math.atan2(dy, dx) * 180) / Math.PI + 90 : r; const turn = ((want - r + 540) % 360) - 180; setPos([nx, ny, r + turn * .22]); }}
        onPointerUp={() => { setDrag(false); setPos(null); onPick(over >= 0 ? bays[over].name : null); }} onPointerCancel={() => { setDrag(false); setPos(null); }}>
        <Car paint={1} /><circle r="13" cy="10" fill="#fff" /><text y="18" textAnchor="middle" fontSize="23" fill="#0d2b24" className="you">P</text>
      </g>
      {!pick && !drag && !pos && <text className="hint" x={tall ? 262 : 30} y={tall ? 222 : 428} fontSize={tall ? 27 : 27}>Drag me</text>}
    </svg>);
}
