import { useEffect, useMemo, useRef, useState } from 'react';
import { Position, useUpdateNodeInternals } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

const getTextAreaWidth = (text) => {
  const longestLine = text.split('\n').reduce((longest, line) => {
    return Math.max(longest, line.length);
  }, 0);

  return Math.min(Math.max(longestLine * 8 + 48, 180), 360);
};

const getVariables = (text) => {
  const variablePattern = /{{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*}}/g;
  const variables = text.matchAll(variablePattern);

  return [...new Set([...variables].map((match) => match[1]))];
};

export const TextNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const textAreaRef = useRef(null);
  const updateNodeInternals = useUpdateNodeInternals();
  const variables = useMemo(() => getVariables(currText), [currText]);
  const variableKey = variables.join('|');

  useEffect(() => {
    const textArea = textAreaRef.current;
    if (!textArea) {
      return;
    }

    textArea.style.height = 'auto';
    textArea.style.height = `${textArea.scrollHeight}px`;
  }, [currText]);

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, updateNodeInternals, variableKey]);

  const handleTextChange = (e) => {
    setCurrText(e.target.value);
    updateNodeField(id, 'text', e.target.value);
  };

  const variableHandles = variables.map((variable, index) => ({
    type: 'target',
    position: Position.Left,
    id: `${id}-variable-${variable}`,
    label: variable,
    dataType: 'text',
    style: { top: `${((index + 1) / (variables.length + 1)) * 100}%` },
  }));

  return (
    <BaseNode
      id={id}
      type="text"
      title="Text"
      data={data}
      handles={[
        ...variableHandles,
        { type: 'source', position: Position.Right, id: `${id}-output`, dataType: 'text' },
      ]}
    >
      <label>
        Text:
        <textarea
          ref={textAreaRef}
          className="text-node__textarea"
          value={currText}
          onChange={handleTextChange}
          style={{ width: getTextAreaWidth(currText) }}
        />
      </label>
    </BaseNode>
  );
}
