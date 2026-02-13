"use client";

import React, { useMemo, useState } from "react";

export type MindNode = {
  id: string;
  label: string;
  sub?: string;
  icon?: string;
  href?: string;
};

function hash01(input: string) {
  // simple deterministic hash -> [0,1)
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // keep uint
  const u = h >>> 0;
  return (u % 10_000) / 10_000;
}

export default function ActivityMindMap({
  center,
  nodes,
  height = 360,
}: {
  center: MindNode;
  nodes: MindNode[];
  height?: number;
}) {
  // Click to "re-orbit" the map; click the active bubble again to open.
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? "");

  // Layout: orbit around center; clicking changes rotation + a bit of jitter.
  const layout = useMemo(() => {
    const cx = 520;
    const cy = height / 2;
    const baseR = Math.min(190, height / 2 - 30);
    const n = Math.max(1, nodes.length);

    const activeIndex = Math.max(0, nodes.findIndex((x) => x.id === activeId));
    // rotate so the active bubble moves towards the top
    const rotate = -((Math.PI * 2 * activeIndex) / n);

    return nodes.map((node, i) => {
      const seed = hash01(node.id);
      const jitter = (seed - 0.5) * 0.22; // small stable wobble
      const a = (Math.PI * 2 * i) / n - Math.PI / 2 + rotate + jitter;

      const isActive = node.id === activeId;
      const r = baseR + (isActive ? 26 : 0) + (activeId ? (hash01(activeId) - 0.5) * 14 : 0);

      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);

      return { node, x, y, isActive };
    });
  }, [nodes, height, activeId]);

  function handleNodeClick(e: React.MouseEvent, node: MindNode) {
    // First click: animate/re-orbit; second click on same node: navigate
    e.preventDefault();
    e.stopPropagation();

    if (activeId === node.id && node.href) {
      window.location.href = node.href;
      return;
    }
    setActiveId(node.id);
  }

  function handleCenterClick(e: React.MouseEvent) {
    if (!center.href) return;
    // center should navigate immediately
    e.preventDefault();
    window.location.href = center.href;
  }

  return (
    <div
      className="ui-card"
      style={{
        padding: 14,
        overflow: "hidden",
        background: "var(--surface)",
      }}
    >
      <div
        className="ui-muted"
        style={{ fontSize: 13, marginBottom: 10, display: "flex", gap: 8, alignItems: "center" }}
      >
        <span>🧠</span>
        <span>Click a bubble to move the map. Click again to open.</span>
      </div>

      <div style={{ width: "100%", overflowX: "auto" }}>
        <svg
          viewBox={`0 0 1040 ${height}`}
          width="100%"
          height={height}
          role="img"
          aria-label="Activity mind map"
        >
          {/* soft background dots */}
          <defs>
            <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" opacity="0.12" />
            </pattern>

            <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="12" floodOpacity="0.18" />
            </filter>
          </defs>
          <rect x="0" y="0" width="1040" height={height} fill="url(#dots)" />

          {/* connectors */}
          {layout.map(({ x, y, node }) => (
            <line
              key={`line-${node.id}`}
              x1={520}
              y1={height / 2}
              x2={x}
              y2={y}
              stroke="currentColor"
              opacity="0.18"
              strokeWidth="2"
            />
          ))}

          {/* center bubble */}
          <g filter="url(#softShadow)">
            <a
              href={center.href || "#"}
              onClick={handleCenterClick}
              style={{ cursor: center.href ? "pointer" : "default" }}
            >
              <rect
                x={520 - 150}
                y={height / 2 - 52}
                rx="20"
                ry="20"
                width="300"
                height="104"
                fill="var(--surface2)"
                stroke="var(--border)"
              />
              <text x={520} y={height / 2 - 8} textAnchor="middle" fontSize="20" fontWeight="800">
                {center.icon ? `${center.icon} ` : ""}
                {center.label}
              </text>
              <text
                x={520}
                y={height / 2 + 18}
                textAnchor="middle"
                fontSize="13"
                opacity="0.75"
                fontStyle="italic"
              >
                {center.sub || "Your current workspace activity"}
              </text>
            </a>
          </g>

          {/* outer bubbles */}
          {layout.map(({ x, y, node, isActive }) => (
            <g
              key={node.id}
              filter="url(#softShadow)"
              transform={`translate(${x},${y})`}
              style={{
                transition: "transform 520ms cubic-bezier(0.2, 0.9, 0.2, 1)",
              }}
            >
              <a
                href={node.href || "#"}
                onClick={(e) => handleNodeClick(e, node)}
                style={{ cursor: node.href ? "pointer" : "default" }}
              >
                <rect
                  x={-145}
                  y={-42}
                  rx="18"
                  ry="18"
                  width="290"
                  height="84"
                  fill={isActive ? "var(--surface2)" : "var(--surface)"}
                  stroke={isActive ? "var(--primary)" : "var(--border)"}
                  opacity={isActive ? 1 : 0.98}
                />
                <text x={0} y={-8} textAnchor="middle" fontSize="16" fontWeight={isActive ? "900" : "800"}>
                  {node.icon ? `${node.icon} ` : ""}
                  {node.label}
                </text>
                <text
                  x={0}
                  y={16}
                  textAnchor="middle"
                  fontSize="12"
                  opacity={0.75}
                  fontStyle="italic"
                >
                  {isActive ? "(click again to open)" : node.sub || ""}
                </text>
              </a>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
