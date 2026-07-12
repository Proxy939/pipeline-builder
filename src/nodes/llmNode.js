import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const LLMNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      type="llm"
      title="LLM"
      data={data}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-system`, dataType: 'text', style: {top: `${100/3}%`} },
        { type: 'target', position: Position.Left, id: `${id}-prompt`, dataType: 'text', style: {top: `${200/3}%`} },
        { type: 'source', position: Position.Right, id: `${id}-response`, dataType: 'text' },
      ]}
    >
      <span className="llm-info-text">Executes prompt via LLM using system instructions.</span>
    </BaseNode>
  );
}
