import { useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
} from '@xyflow/react';
import type { FlowStep } from '../data/types';

type StepData = { step: FlowStep; onSelect: (step: FlowStep) => void };
type StepNodeType = Node<StepData, 'step'>;

function StepNode({ data }: NodeProps<StepNodeType>) {
  return (
    <div
      className="step-node"
      role="button"
      tabIndex={0}
      aria-label={`第 ${data.step.order} 步 ${data.step.title}`}
      onClick={() => data.onSelect(data.step)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          data.onSelect(data.step);
        }
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0, pointerEvents: 'none' }} />
      <span className="step-index">{String(data.step.order).padStart(2, '0')}</span>
      <span>
        <span className="step-title">{data.step.title}</span>
        <span className="step-actor">{data.step.actor}</span>
      </span>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  );
}

const nodeTypes = { step: StepNode } as NodeTypes;

export function FlowCanvas({
  steps,
  onSelect,
  height = 560,
}: {
  steps: FlowStep[];
  onSelect: (step: FlowStep) => void;
  height?: number;
}) {
  const line = '#d8ceb6';
  const accent = '#c2410c';

  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = steps.map((step, index) => ({
      id: `step-${step.order}`,
      type: 'step',
      position: { x: 140, y: index * 88 },
      data: { step, onSelect } satisfies StepData,
      style: { width: 460, height: 54 },
      draggable: false,
    }));

    const edges: Edge[] = steps.slice(1).map((step, index) => ({
      id: `edge-${steps[index].order}-${step.order}`,
      source: `step-${steps[index].order}`,
      target: `step-${step.order}`,
      type: 'smoothstep',
      animated: true,
      style: { stroke: accent, strokeWidth: 1.1, opacity: 0.55 },
      markerEnd: { type: MarkerType.ArrowClosed, width: 12, height: 12, color: accent },
    }));

    return { nodes, edges };
  }, [steps, onSelect]);

  return (
    <div className="flow-canvas" style={{ height }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        minZoom={0.3}
        maxZoom={1.4}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color={line} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
