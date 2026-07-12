import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const ApiNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [method, setMethod] = useState(data?.method || 'GET');
  const [url, setUrl] = useState(data?.url || '');

  const handleMethodChange = (e) => {
    setMethod(e.target.value);
    updateNodeField(id, 'method', e.target.value);
  };

  const handleUrlChange = (e) => {
    setUrl(e.target.value);
    updateNodeField(id, 'url', e.target.value);
  };

  return (
    <BaseNode
      id={id}
      type="api"
      title="API"
      data={data}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input`, dataType: 'any' },
        { type: 'source', position: Position.Right, id: `${id}-response`, dataType: 'json' },
      ]}
    >
      <label>
        Method:
        <select value={method} onChange={handleMethodChange}>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>
      </label>
      <label>
        URL:
        <input type="text" value={url} onChange={handleUrlChange} />
      </label>
    </BaseNode>
  );
};
