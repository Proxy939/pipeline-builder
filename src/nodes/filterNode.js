import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const FilterNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [condition, setCondition] = useState(data?.condition || '');

  const handleConditionChange = (e) => {
    setCondition(e.target.value);
    updateNodeField(id, 'condition', e.target.value);
  };

  return (
    <BaseNode
      id={id}
      type="filter"
      title="Filter"
      data={data}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, dataType: 'any' },
        { type: 'source', position: Position.Right, id: `${id}-output`, dataType: 'any' },
      ]}
    >
      <label>
        Condition:
        <input
          type="text"
          value={condition}
          onChange={handleConditionChange}
        />
      </label>
    </BaseNode>
  );
};
