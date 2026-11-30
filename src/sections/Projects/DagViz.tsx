import { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/env';
import { useMediaQuery } from '../../lib/hooks';
import { useInView } from './useInView';

interface Node { id: string; label: string; x: number; y: number }

const W = 82;
const H = 28;
const NODES: Node[] = [
  { id: 's1', label: 'raw.events', x: 4, y: 62 },
  { id: 's2', label: 'raw.accounts', x: 4, y: 142 },
  { id: 's3', label: 'ref.rules', x: 4, y: 222 },
  { id: 't1', label: 'clean', x: 134, y: 98 },
  { id: 't2', label: 'enrich', x: 134, y: 186 },
  { id: 'j', label: 'join + rules', x: 264, y: 142 },
  { id: 'p', label: 'data.product', x: 394, y: 142 },
];
const EDGES: [string, string][] = [
  ['s1', 't1'], ['s2', 't1'], ['s2', 't2'], ['s3', 't2'], ['t1', 'j'], ['t2', 'j'], ['j', 'p'],
];
const COLS = [
  { x: 4 + W / 2, label: 'source' },
  { x: 134 + W / 2, label: 'transform' },
  { x: 264 + W / 2, label: 'rules' },
  { x: 394 + W / 2, label: 'product' },
];
/** Narrow screens: layers run top → bottom instead of left → right. */
const V_POS: Record<string, { x: number; y: number }> = {
  s1: { x: 4, y: 24 }, s2: { x: 109, y: 24 }, s3: { x: 214, y: 24 },
  t1: { x: 56, y: 96 }, t2: { x: 162, y: 96 },
  j: { x: 109, y: 168 },
  p: { x: 109, y: 240 },
};
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const AUTO = ['p', 't1', 'j', 't2', 's2'];

function upstream(id: string | null): Set<string> {
  const out = new Set<string>();
  if (!id) return out;
  const visit = (n: string) => {
    if (out.has(n)) return;
    out.add(n);
    EDGES.filter(([, b]) => b === n).forEach(([a]) => visit(a));
  };
  visit(id);
  return out;
}

/** Schematic DAG: packets flow along edges; hover/focus a node to trace its upstream lineage. */
export function DagViz() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [hover, setHover] = useState<string | null>(null);
  const [auto, setAuto] = useState<string | null>(null);
  const reduced = useMemo(prefersReducedMotion, []);
  const vertical = useMediaQuery('(max-width: 599px)');

  // Demo the lineage trace on its own while nobody is interacting.
  useEffect(() => {
    if (!inView || hover || reduced) return;
    let i = 0;
    setAuto(AUTO[0]);
    const id = window.setInterval(() => {
      i = (i + 1) % (AUTO.length + 1);
      setAuto(i < AUTO.length ? AUTO[i] : null);
    }, 2400);
    return () => window.clearInterval(id);
  }, [inView, hover, reduced]);

  const focus = hover ?? auto;
  const lineage = useMemo(() => upstream(focus), [focus]);
  const focusNode = focus ? byId[focus] : null;

  const nodes = vertical ? NODES.map((n) => ({ ...n, ...V_POS[n.id] })) : NODES;
  const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const edgePath = (a: string, b: string) => {
    const A = pos[a];
    const B = pos[b];
    if (vertical) {
      const x1 = A.x + W / 2, y1 = A.y + H / 2, x2 = B.x + W / 2, y2 = B.y - H / 2, my = (y1 + y2) / 2;
      return `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
    }
    const x1 = A.x + W, x2 = B.x, mx = (x1 + x2) / 2;
    return `M${x1} ${A.y} C${mx} ${A.y} ${mx} ${B.y} ${x2} ${B.y}`;
  };

  return (
    <div className={`pj-dag${focus ? ' has-focus' : ''}${inView ? '' : ' is-paused'}${vertical ? ' is-vertical' : ''}`} ref={ref}>
      <svg viewBox={vertical ? '0 0 300 262' : '0 0 480 262'} className="pj-dag__svg" role="group" aria-label="Schematic lineage graph">
        {!vertical &&
          COLS.map((c) => (
            <text key={c.label} x={c.x} y={16} className="pj-dag__col">{c.label}</text>
          ))}
        {EDGES.map(([a, b], i) => {
          const d = edgePath(a, b);
          return (
            <g key={`${a}-${b}`} className={`pj-dag__edge${lineage.has(b) ? ' is-on' : ''}`}>
              <path d={d} className="pj-dag__wire" />
              <path d={d} className="pj-dag__flow" style={{ animationDelay: `${(-i * 0.41).toFixed(2)}s` }} />
            </g>
          );
        })}
        {nodes.map((n) => (
          <g
            key={n.id}
            className={`pj-dag__node${lineage.has(n.id) ? ' is-on' : ''}${n.id === focus ? ' is-focus' : ''}`}
            tabIndex={0}
            role="button"
            aria-label={`Trace lineage of ${n.label}`}
            data-cursor="trace"
            onMouseEnter={() => setHover(n.id)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(n.id)}
            onBlur={() => setHover(null)}
          >
            <rect x={n.x} y={n.y - H / 2} width={W} height={H} rx={6} className="pj-dag__box" />
            <circle cx={n.x + 9} cy={n.y} r={2.4} className="pj-dag__pip" />
            <text x={n.x + 16} y={n.y + 3.2} className="pj-dag__label">{n.label}</text>
          </g>
        ))}
      </svg>
      <div className="pj-dag__status label" aria-live="polite">
        {focusNode ? (
          <>
            lineage(<span className="accent">{focusNode.label}</span>) → {lineage.size - 1} upstream
          </>
        ) : (
          <>hover or tap a node → trace upstream lineage</>
        )}
      </div>
    </div>
  );
}
