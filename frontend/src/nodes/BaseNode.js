import { Fragment, useState } from 'react';
import { Handle } from 'reactflow';
import { useStore } from '../store';

// Helper to render SVG icons for each node type
const getNodeIcon = (type) => {
  const normType = String(type).toLowerCase();
  
  if (normType.includes('input')) {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 3h6v6" />
        <path d="M10 14 21 3" />
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      </svg>
    );
  }
  if (normType.includes('output')) {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h6v6" />
        <path d="M13 13 24 8" />
        <rect width="18" height="18" x="2" y="4" rx="2" />
      </svg>
    );
  }
  if (normType === 'llm') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 0 1 7.54 16.59c-.44.5-.42 1.25-.09 1.77A3 3 0 0 0 22 18v-2a6 6 0 0 0-6-6h-2a2 2 0 0 1-2-2V6a4 4 0 0 0-4-4h-.2A10 10 0 0 1 12 2Z" />
        <path d="M12 22a10 10 0 0 1-7.54-16.59c.44-.5.42-1.25.09-1.77A3 3 0 0 0 2 6v2a6 6 0 0 0 6 6h2a2 2 0 0 1 2 2v2a4 4 0 0 0 4 4h.2A10 10 0 0 1 12 22Z" />
      </svg>
    );
  }
  if (normType === 'text') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <line x1="10" y1="9" x2="8" y2="9" />
      </svg>
    );
  }
  if (normType === 'math') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="9" y1="9" x2="15" y2="15" />
        <line x1="15" y1="9" x2="9" y2="15" />
      </svg>
    );
  }
  if (normType === 'filter') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
      </svg>
    );
  }
  if (normType === 'timer') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }
  if (normType === 'note') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3z" />
        <polyline points="14 3 14 9 20 9" />
      </svg>
    );
  }
  if (normType === 'api') {
    return (
      <svg className="node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    );
  }
  
  return <span className="base-node__dot" />;
};

export const BaseNode = ({ id, type, title, data = {}, handles = [], children }) => {
  const category = type || title.toLowerCase();
  const [collapsed, setCollapsed] = useState(false);

  const deleteNode = useStore((state) => state.deleteNode);
  const duplicateNode = useStore((state) => state.duplicateNode);
  const toggleMuteNode = useStore((state) => state.toggleMuteNode);

  const isMuted = !!data.muted;
  const status = data.status || 'idle';

  return (
    <div className={`base-node base-node--${category} base-node--status-${status} ${isMuted ? 'base-node--muted' : ''}`}>
      
      {/* Node action overlay toolbar shown on hover/focus */}
      <div className="base-node__actions">
        <button 
          type="button" 
          className={`base-node__action-btn base-node__action-btn--mute ${isMuted ? 'active' : ''}`}
          onClick={() => toggleMuteNode(id)}
          title={isMuted ? "Unmute node" : "Mute (Disable) node"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {isMuted ? (
              <path d="M11 5 6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
            ) : (
              <path d="M11 5 6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07" />
            )}
          </svg>
        </button>
        <button 
          type="button" 
          className="base-node__action-btn base-node__action-btn--duplicate"
          onClick={() => duplicateNode(id)}
          title="Duplicate node"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </button>
        <button 
          type="button" 
          className="base-node__action-btn base-node__action-btn--delete"
          onClick={() => deleteNode(id)}
          title="Delete node"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>

      {/* Handles */}
      {handles.map((handle) => {
        const labelStyle = handle.style?.top ? { top: handle.style.top } : undefined;
        // Map common handle connections to distinct data types
        const dataType = handle.dataType || (handle.id.includes('prompt') || handle.id.includes('text') || handle.id.includes('output') || handle.id.includes('value') ? 'text' : 
                          handle.id.includes('result') || handle.id.includes('-a') || handle.id.includes('-b') ? 'number' : 'any');

        return (
          <Fragment key={handle.id}>
            <Handle
              className={`base-node__handle base-node__handle--${dataType}`}
              type={handle.type}
              position={handle.position}
              id={handle.id}
              style={handle.style}
            />
            {handle.label && (
              <span
                className={`base-node__handle-label base-node__handle-label--${String(handle.position).toLowerCase()}`}
                style={labelStyle}
              >
                {handle.label}
              </span>
            )}
          </Fragment>
        );
      })}

      {/* Header */}
      <div className="base-node__header" onDoubleClick={() => setCollapsed(!collapsed)}>
        <div className="base-node__header-title-container">
          {getNodeIcon(category)}
          <span className="base-node__title">{title}</span>
          {data.executionTime !== undefined && (
            <span className="base-node__time-badge" title="Node execution time">
              ⚡ {data.executionTime}ms
            </span>
          )}
        </div>
        <button 
          type="button" 
          className={`base-node__collapse-btn ${collapsed ? 'collapsed' : ''}`}
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand node" : "Collapse node"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>

      {/* Body */}
      {!collapsed && (
        <div className="base-node__body">
          {children}
        </div>
      )}
    </div>
  );
};
