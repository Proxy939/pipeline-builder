import { useState } from 'react';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';

export const NoteNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [note, setNote] = useState(data?.note || '');

  const handleNoteChange = (e) => {
    setNote(e.target.value);
    updateNodeField(id, 'note', e.target.value);
  };

  return (
    <BaseNode id={id} type="note" title="Note" data={data}>
      <label>
        Comments:
        <textarea value={note} onChange={handleNoteChange} />
      </label>
    </BaseNode>
  );
};
