import { useMemo, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
} from '@xyflow/react';
import type { ArchEdge, ArchLayer, ArchNode, ArchitectureData, ModuleData } from '../data/types';
import { layerPalette, layerWash } from '../theme';
import { NodeDrawer } from './NodeDrawer';

type ServiceData = { node: ArchNode; color: string; onSelect: (node: ArchNode) => void };
type LayerData = { layer: ArchLayer };

const layerColor = (layer: string) => layerPalette[layer] ?? layerPalette.ungrouped;

function ServiceNode({ data }: NodeProps<Node<ServiceData>>) {
  return (
    <div
      className="service-node"
      style={{ position: 'relative' }}
      role="button"
      tabIndex={0}
      aria-label={`${data.node.label} ${data.node.subtitle}`}
      onClick={() => data.onSelect(data.node)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          data.onSelect(data.node);
        }
      }}
    >
      <span className="service-node-bar" style={{ background: data.color }} />
      <Handle type="target" position={Position.Top} style={{ opacity: 0, pointerEvents: 'none' }} />
      <div className="service-node-label">{data.node.label}</div>
      <div className="service-node-sub">{data.node.subtitle}</div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  );
}

function LayerBandNode({ data }: NodeProps<Node<LayerData>>) {
  return (
    <div className="layer-band" style={{ background: layerWash[data.layer.id] ?? 'rgba(255,255,255,0.35)' }}>
      <div className="layer-band-index">{data.layer.index} / LAYER</div>
      <div className="layer-band-label">{data.layer.label}</div>
      <div className="layer-band-desc">{data.layer.description}</div>
    </div>
  );
}

const nodeTypes = {
  service: ServiceNode,
  layerBand: LayerBandNode,
} as NodeTypes;

const kindPalette: Record<string, string> = {
  http: '#c2410c',
  event: '#d9a61c',
  data: '#3e6b8f',
  dispatch: '#e0561f',
  exec: '#57544e',
  auth: '#8c8676',
  mcp: '#8c8676',
};

export function GraphCanvas({
  architecture,
  modules,
}: {
  architecture: ArchitectureData;
  modules: ModuleData[];
}) {
  const [selected, setSelected] = useState<ArchNode | null>(null);
  const colors = { surface: '#ffffff', line: '#d8ceb6', text: '#57544e', label: '#1c1c1c' };

  const { nodes, edges } = useMemo(() => {
    const layerNodes: Node[] = architecture.layers.map((layer) => ({
      id: `layer-${layer.id}`,
      type: 'layerBand',
      position: { x: 0, y: layer.y },
      data: { layer } satisfies LayerData,
      draggable: false,
      selectable: false,
      focusable: false,
      style: { width: architecture.canvas.width, height: layer.height, zIndex: -1 },
      zIndex: -1,
    }));

    const serviceNodes: Node[] = architecture.nodes.map((node) => ({
      id: node.id,
      type: 'service',
      position: { x: node.x, y: node.y },
      data: { node, color: layerColor(node.layer), onSelect: setSelected } satisfies ServiceData,
      style: { width: node.w, height: node.h },
      draggable: false,
    }));

    const flowEdges: Edge[] = (architecture.edges as ArchEdge[]).map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: 'smoothstep',
      animated: edge.kind === 'dispatch',
      style: { stroke: kindPalette[edge.kind] ?? colors.line, strokeWidth: 1.2 },
      labelStyle: {
        fill: colors.text,
        fontSize: 9.5,
        fontFamily: '"JetBrains Mono", monospace',
      },
      labelBgStyle: { fill: colors.surface, fillOpacity: 0.92, stroke: colors.line },
      labelBgPadding: [4, 2] as [number, number],
      labelBgBorderRadius: 3,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: kindPalette[edge.kind] ?? colors.line,
      },
    }));

    return { nodes: [...layerNodes, ...serviceNodes], edges: flowEdges };
  }, [architecture, colors.line, colors.surface, colors.text]);

  return (
    <>
      <div className="graph-panel">
        <div className="graph-toolbar">
          <div className="layer-legend">
            {architecture.layers.map((layer) => (
              <span className="legend-item" key={layer.id}>
                <span className="legend-dot" style={{ background: layerColor(layer.id) }} />
                {layer.index} {layer.label}
              </span>
            ))}
          </div>
          <span className="muted" style={{ fontSize: 11.5 }}>
            点击节点查看职责与源码路径 · 拖拽画布、滚轮缩放
          </span>
        </div>
        <div className="graph-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.08 }}
            minZoom={0.35}
            maxZoom={1.6}
            nodesDraggable={false}
            nodesConnectable={false}
            edgesFocusable={false}
            proOptions={{ hideAttribution: true }}
            onNodeClick={(_, node) => {
              if (node.type === 'service') {
                setSelected((node.data as ServiceData).node);
              }
            }}
          >
            <Background variant={BackgroundVariant.Dots} gap={22} size={1} color={colors.line} />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              maskColor="rgba(245,237,219,0.78)"
              nodeColor={(node) => (node.type === 'service' ? (node.data as ServiceData).color : 'transparent')}
            />
          </ReactFlow>
        </div>
      </div>
      <NodeDrawer
        node={selected}
        opened={Boolean(selected)}
        onClose={() => setSelected(null)}
        layers={architecture.layers}
        modules={modules}
      />
    </>
  );
}
