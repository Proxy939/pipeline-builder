import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const MathNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [operation, setOperation] = useState(data?.operation || '+');

  const handleOperationChange = (e) => {
    setOperation(e.target.value);
    updateNodeField(id, 'operation', e.target.value);
  };

  return (
    <BaseNode
      id={id}
      type="math"
      title="Math"
      data={data}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-a`, dataType: 'number', style: {top: `${100/3}%`} },
        { type: 'target', position: Position.Left, id: `${id}-b`, dataType: 'number', style: {top: `${200/3}%`} },
        { type: 'source', position: Position.Right, id: `${id}-result`, dataType: 'number' },
      ]}
    >
      <label>
        Operation:
        <select value={operation} onChange={handleOperationChange}>
          <option value="+">+</option>
          <option value="-">-</option>
          <option value="*">*</option>
          <option value="/">/</option>
        </select>
      </label>
    </BaseNode>
  );
};
