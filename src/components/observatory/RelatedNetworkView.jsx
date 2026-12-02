import React, { useMemo, useState } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { buildRelatedNetwork } from '../../utils/analytics';

const NODE_COLORS = {
  region: '#163B2D',
  species: '#426B4F',
  family: '#92745B',
  observation: '#DDA8A8',
};

export default function RelatedNetworkView({ records, onSelectSpeciesById }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  const network = useMemo(() => buildRelatedNetwork(records), [records]);

  const nodeMap = useMemo(() => new Map(network.nodes.map((n) => [n.id, n])), [network]);

  const activeId = hoveredId || selectedNode?.id || null;

  const connectedIds = useMemo(() => {
    if (!activeId) return new Set();
    const set = new Set([activeId]);
    network.edges.forEach((e) => {
      if (e.source === activeId) set.add(e.target);
      if (e.target === activeId) set.add(e.source);
    });
    return set;
  }, [activeId, network]);

  if (records.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#C7D5C0] bg-white p-12 text-center">
        <p className="font-editorial text-2xl font-bold text-[#163B2D]">
          No Network Relationships to Display
        </p>
        <p className="mt-2 text-xs text-[#163B2D]/70">
          Reset filters to explore connections between species, families, regions, and localities.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Interactive SVG Cluster Graph */}
      <div className="overflow-hidden rounded-3xl border border-[#C7D5C0] bg-white shadow-sm lg:col-span-9">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7D5C0]/60 bg-[#F7F5EC] px-5 py-3 text-xs">
          <span className="font-semibold text-[#163B2D]">
            Related Ecological &amp; Taxonomic Network ({network.nodes.length} nodes ·{' '}
            {network.edges.length} connections)
          </span>
          <span className="text-[#163B2D]/70">
            Hover or click any node to inspect species–family–region links
          </span>
        </div>

        <div className="relative bg-white p-2">
          <svg
            viewBox="0 0 900 520"
            className="h-[460px] w-full select-none sm:h-[520px]"
            role="img"
            aria-label="Species, family, region, and observation cluster network"
          >
            {/* Edges */}
            {network.edges.map((edge) => {
              const s = nodeMap.get(edge.source);
              const t = nodeMap.get(edge.target);
              if (!s || !t) return null;

              const isHighlighted =
                !activeId || (connectedIds.has(edge.source) && connectedIds.has(edge.target));
              const stroke =
                edge.kind === 'taxonomy'
                  ? '#92745B'
                  : edge.kind === 'regional'
                  ? '#426B4F'
                  : '#DDA8A8';

              return (
                <line
                  key={edge.id}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={stroke}
                  strokeWidth={activeId && isHighlighted ? 2 : 1.15}
                  strokeOpacity={isHighlighted ? 0.65 : 0.12}
                  strokeDasharray={edge.kind === 'taxonomy' ? '4 3' : undefined}
                />
              );
            })}

            {/* Nodes */}
            {network.nodes.map((node) => {
              const isHighlighted = !activeId || connectedIds.has(node.id);
              const fill = NODE_COLORS[node.kind] || '#163B2D';
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedNode(node)}
                  className="cursor-pointer"
                  opacity={isHighlighted ? 1 : 0.2}
                >
                  <circle
                    r={node.radius}
                    fill={fill}
                    stroke={isSelected ? '#163B2D' : '#F7F5EC'}
                    strokeWidth={isSelected ? 3 : 1.75}
                  />
                  {node.kind !== 'observation' && (
                    <text
                      y={node.radius + 13}
                      textAnchor="middle"
                      className="fill-[#163B2D] text-[10px] font-semibold"
                    >
                      {node.label.length > 22 ? `${node.label.slice(0, 20)}…` : node.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Right Sidebar: Legend + Selected Node Inspector */}
      <div className="space-y-4 lg:col-span-3">
        <div className="rounded-3xl border border-[#C7D5C0] bg-white p-5 shadow-sm">
          <h3 className="font-editorial text-xl font-bold text-[#163B2D]">Network Legend</h3>
          <div className="mt-3 space-y-2.5 text-xs text-[#163B2D]">
            <div className="flex items-center gap-2.5">
              <span className="h-4 w-4 rounded-full bg-[#163B2D]" />
              <span>Himalayan Region Hub</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-full bg-[#426B4F]" />
              <span>Documented Species</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-3 w-3 rounded-full bg-[#92745B]" />
              <span>Botanical Family</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DDA8A8] border border-[#92745B]/40" />
              <span>Illustrative Locality Node</span>
            </div>
            <hr className="border-[#C7D5C0]/60" />
            <div className="flex items-center gap-2.5 text-[11px] text-[#163B2D]/80">
              <span className="w-5 border-t-2 border-[#426B4F]" />
              <span>Regional Distribution Link</span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] text-[#163B2D]/80">
              <span className="w-5 border-t-2 border-dashed border-[#92745B]" />
              <span>Taxonomic Family Link</span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] text-[#163B2D]/80">
              <span className="w-5 border-t-2 border-[#DDA8A8]" />
              <span>Locality → Species Link</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#C7D5C0] bg-[#F7F5EC] p-5 shadow-sm">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#426B4F]">
            <Info className="h-3.5 w-3.5" />
            <span>Node Inspector</span>
          </div>
          {selectedNode ? (
            <div className="mt-2 space-y-2">
              <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#426B4F] border border-[#C7D5C0]">
                {selectedNode.kind}
              </span>
              <h4 className="font-editorial text-xl font-bold text-[#163B2D]">
                {selectedNode.label}
              </h4>
              {selectedNode.scientific && (
                <p className="text-xs italic text-[#92745B]">{selectedNode.scientific}</p>
              )}
              <p className="text-xs text-[#163B2D]/80">{selectedNode.meta}</p>
              {selectedNode.speciesId && (
                <button
                  type="button"
                  onClick={() => onSelectSpeciesById?.(selectedNode.speciesId)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#163B2D] px-4 py-1.5 text-xs font-semibold text-[#F7F5EC] transition hover:bg-[#426B4F]"
                >
                  <span>Open Species Profile</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-[#163B2D]/75">
              Click any circle on the graph to inspect how regions, botanical families, and
              species cluster together in the active dataset.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
