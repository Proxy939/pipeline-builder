import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const TimerNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [seconds, setSeconds] = useState(data?.seconds || 1);

  const handleSecondsChange = (e) => {
    setSeconds(e.target.value);
    updateNodeField(id, 'seconds', e.target.value);
  };

  return (
    <BaseNode
      id={id}
      type="timer"
      title="Timer"
      data={data}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, dataType: 'any' },
        { type: 'source', position: Position.Right, id: `${id}-output`, dataType: 'any' },
      ]}
    >
      <label>
        Seconds:
        <input
          type="number"
          value={seconds}
          onChange={handleSecondsChange}
        />
      </label>
    </BaseNode>
  );
};
