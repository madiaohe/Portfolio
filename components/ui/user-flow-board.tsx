'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { LocateFixed, Maximize2, Minus, Plus, X } from 'lucide-react';
import type { HomeLanguage } from '@/lib/home-copy';
import type {
  UserFlowEdge,
  UserFlowEdgePath,
  UserFlowGraph,
  UserFlowNode,
  UserFlowNodeKind,
} from '@/lib/filtra-user-flows';
import './user-flow-board.css';

type ViewportTransform = {
  scale: number;
  tx: number;
  ty: number;
};

type RoutedEdge = {
  index: number;
  edge: UserFlowEdge;
  d: string;
  labelX: number;
  labelY: number;
  showRestLabel: boolean;
};

const KIND_LABELS: Record<UserFlowNodeKind, { zh: string; en: string }> = {
  entry: { zh: '入口', en: 'Entry' },
  page: { zh: '页面', en: 'Page' },
  substate: { zh: '状态', en: 'State' },
  modal: { zh: '抽屉 / 弹窗', en: 'Drawer / Modal' },
  decision: { zh: '分流判断', en: 'Decision' },
  exception: { zh: '异常 / 拦截', en: 'Exception' },
  system: { zh: '系统态', en: 'System' },
};

const MAX_SCALE = 2.4;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Build a smooth rounded-corner orthogonal SVG path from a sequence of points. */
function roundedPolyline(points: [number, number][], radius = 10): string {
  if (points.length < 2) return '';
  // Collapse consecutive duplicates / collinear segments
  const clean: [number, number][] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = clean[clean.length - 1];
    const cur = points[i];
    if (Math.hypot(cur[0] - prev[0], cur[1] - prev[1]) > 0.5) {
      clean.push(cur);
    }
  }
  if (clean.length < 2) return '';
  let d = `M ${clean[0][0].toFixed(1)} ${clean[0][1].toFixed(1)}`;
  if (clean.length === 2) {
    return `${d} L ${clean[1][0].toFixed(1)} ${clean[1][1].toFixed(1)}`;
  }

  for (let i = 1; i < clean.length - 1; i++) {
    const p0 = clean[i - 1];
    const p1 = clean[i];
    const p2 = clean[i + 1];
    const v1x = p0[0] - p1[0];
    const v1y = p0[1] - p1[1];
    const v2x = p2[0] - p1[0];
    const v2y = p2[1] - p1[1];
    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    if (len1 < 1 || len2 < 1) {
      d += ` L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
      continue;
    }
    const r = Math.min(radius, len1 * 0.45, len2 * 0.45);
    const ax = p1[0] + (v1x / len1) * r;
    const ay = p1[1] + (v1y / len1) * r;
    const bx = p1[0] + (v2x / len2) * r;
    const by = p1[1] + (v2y / len2) * r;
    d += ` L ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }

  const last = clean[clean.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

/** Precompute clean orthogonal paths and collision-free rest pill positions. */
function routeEdges(graph: UserFlowGraph): {
  routed: RoutedEdge[];
  inPorts: Set<string>;
  outPorts: Set<string>;
  primaryNodes: Set<string>;
} {
  const byId = new Map<string, UserFlowNode>(
    graph.nodes.map((node) => [node.id, node]),
  );
  const inPorts = new Set<string>();
  const outPorts = new Set<string>();
  const primaryNodes = new Set<string>();

  // Track parallel edges between similar columns to fan out their vertical jogs
  const slotCounter = new Map<string, number>();

  // Keep pill collision boxes (initialized with every node + lane header box)
  const occupied: { x1: number; y1: number; x2: number; y2: number }[] = [
    ...graph.nodes.map((n) => ({
      x1: n.x - 6,
      y1: n.y - 6,
      x2: n.x + n.w + 6,
      y2: n.y + n.h + 6,
    })),
    ...graph.lanes.map((lane) => ({
      x1: lane.x + 10,
      y1: lane.y + 8,
      x2: lane.x + Math.min(lane.w - 16, 260),
      y2: lane.y + 38,
    })),
  ];

  // Route primary & exception first so they get priority for pill placement
  const priorityRank: Record<UserFlowEdgePath, number> = {
    primary: 0,
    exception: 1,
    branch: 2,
    loop: 3,
  };
  const ordered = graph.edges
    .map((edge, index) => ({ edge, index }))
    .sort((a, b) => priorityRank[a.edge.path] - priorityRank[b.edge.path]);

  const routed: RoutedEdge[] = [];

  for (const { edge, index } of ordered) {
    const src = byId.get(edge.from);
    const dst = byId.get(edge.to);
    if (!src || !dst) continue;

    outPorts.add(src.id);
    inPorts.add(dst.id);
    if (edge.path === 'primary') {
      primaryNodes.add(src.id);
      primaryNodes.add(dst.id);
    }

    const sx = src.x + src.w;
    const sy = src.y + src.h / 2;
    const dx = dst.x;
    const dy = dst.y + dst.h / 2;
    const sameLane = src.group.zh === dst.group.zh;

    const slotKey = `${Math.round(sx / 80)}->${Math.round(dx / 80)}:${sameLane ? 1 : 0}`;
    const slot = slotCounter.get(slotKey) ?? 0;
    slotCounter.set(slotKey, slot + 1);
    const jitterOffsets = [0, -1, 1, -2, 2];
    const jitter = jitterOffsets[slot % jitterOffsets.length] * 8;

    let pts: [number, number][];
    let labelX: number;
    let labelY: number;

    if (src.id === dst.id) {
      // Self-loop edge: clean rounded loop arching above or below the card
      const side = edge.selfLoopSide ?? 'bottom';
      const padX = 16;
      const loopY = side === 'top' ? src.y - 26 : src.y + src.h + 30;
      pts = [
        [sx, sy],
        [sx + padX, sy],
        [sx + padX, loopY],
        [dx - padX, loopY],
        [dx - padX, dy],
        [dx, dy],
      ];
      labelX = src.x + src.w / 2;
      labelY = loopY;
    } else if (dx >= sx + 12) {
      // Forward left-to-right orthogonal step
      const midX = sx + (dx - sx) * 0.5 + jitter;
      if (Math.abs(sy - dy) < 2) {
        pts = [
          [sx, sy],
          [dx, dy],
        ];
        labelX = (sx + dx) / 2;
        labelY =
          edge.labelY ?? (edge.alwaysShowLabel && dx - sx >= 96 ? sy : sy - 14);
      } else {
        pts = [
          [sx, sy],
          [midX, sy],
          [midX, dy],
          [dx, dy],
        ];
        labelX = midX;
        labelY = edge.labelY ?? (sy + dy) / 2;
      }
    } else if (Math.abs(src.x - dst.x) < 16 && sameLane) {
      // Vertical same-column edge: clean side rail on right gutter
      const railX = sx + 22 + (slot % 4) * 9;
      pts = [
        [sx, sy],
        [railX, sy],
        [railX, dy],
        [sx, dy],
      ];
      labelX = railX;
      labelY = edge.labelY ?? (sy + dy) / 2;
    } else {
      // Backward loop or cross-lane jump: smooth orthogonal detour outside source/target cards
      const exitX = sx + 22 + (slot % 3) * 8;
      const enterX = dx - 22 - (slot % 3) * 8;
      const midY =
        edge.midY ??
        (Math.abs(sy - dy) < src.h + 24
          ? Math.min(src.y, dst.y) - 20 - (slot % 3) * 8
          : (sy + dy) / 2 + jitter);
      pts = [
        [sx, sy],
        [exitX, sy],
        [exitX, midY],
        [enterX, midY],
        [enterX, dy],
        [dx, dy],
      ];
      labelX = (exitX + enterX) / 2;
      labelY = edge.labelY ?? midY;
    }

    // Determine whether this edge's label can display cleanly at rest without colliding
    let showRestLabel = false;
    const eligibleForRest =
      edge.label.zh.length > 0 &&
      (edge.alwaysShowLabel ||
        (sameLane && (edge.path === 'primary' || edge.path === 'exception')));
    if (eligibleForRest) {
      const estW = Math.min(168, Math.max(54, edge.label.zh.length * 11 + 16));
      const estH = 22;
      const box = {
        x1: labelX - estW / 2 - 4,
        y1: labelY - estH / 2 - 3,
        x2: labelX + estW / 2 + 4,
        y2: labelY + estH / 2 + 3,
      };
      const collides = occupied.some(
        (b) => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1,
      );
      if (!collides) {
        showRestLabel = true;
        occupied.push(box);
      }
    }

    routed.push({
      index,
      edge,
      d: roundedPolyline(pts, 10),
      labelX,
      labelY,
      showRestLabel,
    });
  }

  // Paint loops underneath branches underneath exceptions underneath primary
  routed.sort((a, b) => priorityRank[b.edge.path] - priorityRank[a.edge.path]);

  return { routed, inPorts, outPorts, primaryNodes };
}

function FlowCanvas({
  graph,
  language,
  showControls,
  showInspector,
}: {
  graph: UserFlowGraph;
  language: HomeLanguage;
  showControls: boolean;
  showInspector: boolean;
}) {
  const zh = language === 'zh';
  const viewportRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewportTransform>({
    scale: 0.4,
    tx: 24,
    ty: 24,
  });
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const minScaleRef = useRef(0.16);
  const didFitRef = useRef(false);

  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originTx: number;
    originTy: number;
    moved: boolean;
    downNodeId: string | null;
  } | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { routed, inPorts, outPorts, primaryNodes } = useMemo(
    () => routeEdges(graph),
    [graph],
  );

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const node of graph.nodes) map.set(node.id, new Set([node.id]));
    for (const edge of graph.edges) {
      map.get(edge.from)?.add(edge.to);
      map.get(edge.to)?.add(edge.from);
    }
    return map;
  }, [graph]);

  const focusId = selectedId ?? hoveredId;
  const relatedNodes = focusId ? adjacency.get(focusId) : undefined;
  const selectedNode = useMemo(
    () =>
      selectedId
        ? (graph.nodes.find((n) => n.id === selectedId) ?? null)
        : null,
    [graph.nodes, selectedId],
  );

  const fitToViewport = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (vw <= 0 || vh <= 0) return;
    const pad = showControls ? 36 : 20;
    const fitScale = Math.min(
      (vw - pad * 2) / graph.width,
      (vh - pad * 2) / graph.height,
      1,
    );
    const safeScale = Math.max(0.14, fitScale);
    minScaleRef.current = Math.min(safeScale * 0.65, 0.14);
    const tx = Math.round((vw - graph.width * safeScale) / 2);
    const ty = Math.round((vh - graph.height * safeScale) / 2);
    setView({ scale: safeScale, tx, ty });
  }, [graph.height, graph.width, showControls]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    didFitRef.current = false;
    const ro = new ResizeObserver(() => {
      if (!didFitRef.current && el.clientWidth > 0 && el.clientHeight > 0) {
        didFitRef.current = true;
        fitToViewport();
      }
    });
    ro.observe(el);
    if (el.clientWidth > 0 && el.clientHeight > 0) {
      didFitRef.current = true;
      fitToViewport();
    }
    return () => ro.disconnect();
  }, [fitToViewport]);

  // Non-passive wheel handler: zooms inside the board without scrolling page
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const rect = el.getBoundingClientRect();
      const cx = event.clientX - rect.left;
      const cy = event.clientY - rect.top;
      const current = viewRef.current;
      const sensitivity = event.ctrlKey ? 0.01 : 0.0022;
      const clampedDelta = clamp(event.deltaY, -180, 180);
      const factor = Math.exp(-clampedDelta * sensitivity);
      const nextScale = clamp(
        current.scale * factor,
        minScaleRef.current,
        MAX_SCALE,
      );
      const ratio = nextScale / current.scale;
      const nextTx = cx - (cx - current.tx) * ratio;
      const nextTy = cy - (cy - current.ty) * ratio;
      setView({ scale: nextScale, tx: nextTx, ty: nextTy });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const zoomAtCenter = useCallback((factor: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    setView((current) => {
      const nextScale = clamp(
        current.scale * factor,
        minScaleRef.current,
        MAX_SCALE,
      );
      const ratio = nextScale / current.scale;
      return {
        scale: nextScale,
        tx: cx - (cx - current.tx) * ratio,
        ty: cy - (cy - current.ty) * ratio,
      };
    });
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('button:not(.uf-node)')) return;
    const downNodeId =
      target.closest<HTMLElement>('[data-node-id]')?.dataset.nodeId ?? null;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originTx: viewRef.current.tx,
      originTy: viewRef.current.ty,
      moved: false,
      downNodeId,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.moved) {
      setView((current) => ({
        ...current,
        tx: drag.originTx + dx,
        ty: drag.originTy + dy,
      }));
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const wasDrag = drag.moved;
    const downNodeId = drag.downNodeId;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!wasDrag) {
      if (downNodeId) {
        setSelectedId((prev) => (prev === downNodeId ? null : downNodeId));
      } else {
        setSelectedId(null);
      }
    }
  };

  const selectedStats = useMemo(() => {
    if (!selectedNode) return null;
    const incoming = graph.edges.filter((e) => e.to === selectedNode.id).length;
    const outgoing = graph.edges.filter(
      (e) => e.from === selectedNode.id,
    ).length;
    return { incoming, outgoing };
  }, [graph.edges, selectedNode]);

  return (
    <>
      <div
        ref={viewportRef}
        className="uf-viewport"
        data-dragging={dragging ? 'true' : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest('[data-node-id]')) return;
          fitToViewport();
        }}
      >
        <div
          className="uf-world"
          data-has-focus={focusId ? 'true' : undefined}
          style={{
            width: graph.width,
            height: graph.height,
            transform: `translate3d(${view.tx}px, ${view.ty}px, 0) scale(${view.scale})`,
          }}
        >
          {/* SVG Swimlanes & Orthogonal Connectors */}
          <svg
            className="uf-svg"
            width={graph.width}
            height={graph.height}
            viewBox={`0 0 ${graph.width} ${graph.height}`}
            aria-hidden="true"
          >
            {graph.lanes.map((lane) => (
              <rect
                key={lane.id}
                className="uf-lane"
                x={lane.x}
                y={lane.y}
                width={lane.w}
                height={lane.h}
                rx={10}
              />
            ))}
            {routed.map((item) => {
              const related =
                focusId !== null &&
                (item.edge.from === focusId || item.edge.to === focusId);
              return (
                <path
                  key={`${item.edge.from}-${item.edge.to}-${item.index}`}
                  className={`uf-edge uf-edge--${item.edge.path}`}
                  data-related={related ? 'true' : undefined}
                  d={item.d}
                />
              );
            })}
          </svg>

          {/* Swimlane Header Labels */}
          {graph.lanes.map((lane) => (
            <div
              key={`${lane.id}-label`}
              className="uf-lane-label"
              style={{ left: lane.x + 16, top: lane.y + 14 }}
            >
              <span>{lane.label[language]}</span>
              <span className="uf-lane-count">{lane.count}</span>
            </div>
          ))}

          {/* Edge Condition Pills */}
          {routed.map((item) => {
            const related =
              focusId !== null &&
              (item.edge.from === focusId || item.edge.to === focusId);
            if (!item.showRestLabel && !related) return null;
            const text = item.edge.label[language];
            if (!text) return null;
            return (
              <span
                key={`pill-${item.index}`}
                className={`uf-edge-pill uf-edge-pill--${item.edge.path}`}
                data-related={related ? 'true' : undefined}
                style={{ left: item.labelX, top: item.labelY }}
              >
                {text}
              </span>
            );
          })}

          {/* HTML Page & Exception Nodes */}
          {graph.nodes.map((node) => {
            const isSelected = selectedId === node.id;
            const isRelated = relatedNodes ? relatedNodes.has(node.id) : false;
            const isPrimary = primaryNodes.has(node.id);
            const summaryText =
              typeof node.summary === 'string'
                ? node.summary
                : node.summary[language];
            return (
              <button
                key={node.id}
                type="button"
                data-node-id={node.id}
                data-selected={isSelected ? 'true' : undefined}
                data-related={isRelated ? 'true' : undefined}
                data-primary={isPrimary ? 'true' : undefined}
                className={`uf-node uf-node--${node.kind}`}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.w,
                  height: node.h,
                }}
                title={`${node.title[language]} — ${summaryText}`}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() =>
                  setHoveredId((cur) => (cur === node.id ? null : cur))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId((prev) =>
                      prev === node.id ? null : node.id,
                    );
                  }
                }}
              >
                {inPorts.has(node.id) && (
                  <span className="uf-port uf-port--in" aria-hidden="true" />
                )}
                {outPorts.has(node.id) && (
                  <span className="uf-port uf-port--out" aria-hidden="true" />
                )}
                <span className="uf-node__top">
                  <span className="uf-node__dot" aria-hidden="true" />
                  <span className="uf-node__kind">
                    {KIND_LABELS[node.kind][language]}
                  </span>
                </span>
                <span className="uf-node__title">{node.title[language]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen-only Floating Zoom Controls */}
      {showControls && (
        <div
          className="uf-controls"
          role="toolbar"
          aria-label={zh ? '缩放控制' : 'Zoom controls'}
        >
          <div className="uf-controls__group">
            <button
              type="button"
              className="uf-ctrl-btn"
              onClick={fitToViewport}
              title={zh ? '适配画布居中' : 'Fit to view'}
              aria-label={zh ? '适配画布居中' : 'Fit to view'}
            >
              <LocateFixed size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="uf-ctrl-divider" aria-hidden="true" />
            <button
              type="button"
              className="uf-ctrl-btn"
              onClick={() => zoomAtCenter(1.25)}
              title={zh ? '放大' : 'Zoom in'}
              aria-label={zh ? '放大' : 'Zoom in'}
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="uf-ctrl-zoom">
              {Math.round(view.scale * 100)}%
            </span>
            <button
              type="button"
              className="uf-ctrl-btn"
              onClick={() => zoomAtCenter(0.8)}
              title={zh ? '缩小' : 'Zoom out'}
              aria-label={zh ? '缩小' : 'Zoom out'}
            >
              <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen-only Selected Node Inspector */}
      {showInspector && selectedNode && selectedStats && (
        <aside
          className="uf-inspector"
          aria-label={zh ? '节点详情' : 'Node details'}
        >
          <div className="uf-inspector__head">
            <span className="uf-inspector__meta">
              {selectedNode.group[language]} ·{' '}
              {KIND_LABELS[selectedNode.kind][language]} ·{' '}
              {zh
                ? `入 ${selectedStats.incoming} / 出 ${selectedStats.outgoing}`
                : `${selectedStats.incoming} in / ${selectedStats.outgoing} out`}
            </span>
            <button
              type="button"
              className="uf-inspector__close"
              onClick={() => setSelectedId(null)}
              aria-label={zh ? '关闭详情' : 'Close details'}
            >
              <X size={13} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <h4 className="uf-inspector__title">
            {selectedNode.title[language]}
          </h4>
          <p className="uf-inspector__summary">
            {typeof selectedNode.summary === 'string'
              ? selectedNode.summary
              : selectedNode.summary[language]}
          </p>
        </aside>
      )}
    </>
  );
}

export function UserFlowBoard({
  graph,
  language,
}: {
  graph: UserFlowGraph;
  language: HomeLanguage;
}) {
  const zh = language === 'zh';
  const [expanded, setExpanded] = useState(false);

  // Lock page scroll & handle Escape while fullscreen modal is open
  useEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      root.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  const exceptionCount = useMemo(
    () => graph.nodes.filter((n) => n.kind === 'exception').length,
    [graph.nodes],
  );

  return (
    <figure className="uf-wrap">
      <section
        className="uf-slab"
        data-compact={graph.compact ? 'true' : undefined}
        aria-label={graph.title[language]}
      >
        <FlowCanvas
          graph={graph}
          language={language}
          showControls={false}
          showInspector={false}
        />
        <button
          type="button"
          className="uf-expand-btn"
          onClick={() => setExpanded(true)}
          title={zh ? '全屏查看 User Flow' : 'Expand user flow'}
          aria-label={zh ? '全屏查看 User Flow' : 'Expand user flow'}
        >
          <Maximize2 size={15} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </section>
      <figcaption className="uf-caption">{graph.caption[language]}</figcaption>

      {expanded &&
        typeof document !== 'undefined' &&
        createPortal(
          <dialog
            className="uf-modal"
            open
            aria-modal="true"
            aria-label={graph.title[language]}
          >
            <header className="uf-modal__header">
              <div className="uf-modal__heading">
                <h3 className="uf-modal__title">{graph.title[language]}</h3>
                <span className="uf-modal__stats">
                  {zh
                    ? `${graph.nodes.length} 个节点${exceptionCount > 0 ? `（含 ${exceptionCount} 个异常态）` : ''} · ${graph.edges.length} 条流转`
                    : `${graph.nodes.length} nodes${exceptionCount > 0 ? ` (${exceptionCount} exceptions)` : ''} · ${graph.edges.length} edges`}
                </span>
              </div>
              <div className="uf-modal__right">
                <div className="uf-legend" aria-hidden="true">
                  <span className="uf-legend__item">
                    <span className="uf-legend__swatch uf-legend__swatch--primary" />
                    {zh ? '核心主线' : 'Primary'}
                  </span>
                  <span className="uf-legend__item">
                    <span className="uf-legend__swatch" />
                    {zh ? '常规分支' : 'Branch'}
                  </span>
                  <span className="uf-legend__item">
                    <span className="uf-legend__swatch uf-legend__swatch--exception" />
                    {zh ? '异常 / 拦截' : 'Exception'}
                  </span>
                  <span className="uf-legend__item">
                    <span className="uf-legend__swatch uf-legend__swatch--loop" />
                    {zh ? '回流' : 'Return'}
                  </span>
                </div>
                <button
                  type="button"
                  className="uf-modal__close"
                  onClick={() => setExpanded(false)}
                  title={zh ? '退出全屏 (Esc)' : 'Close fullscreen (Esc)'}
                  aria-label={zh ? '退出全屏' : 'Close fullscreen'}
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </header>
            <div className="uf-modal__body">
              <FlowCanvas
                graph={graph}
                language={language}
                showControls
                showInspector
              />
            </div>
          </dialog>,
          document.body,
        )}
    </figure>
  );
}
