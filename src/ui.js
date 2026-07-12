import { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, { Controls, Background, MiniMap, BackgroundVariant, useReactFlow } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { InputNode } from './nodes/inputNode';
import { LLMNode } from './nodes/llmNode';
import { OutputNode } from './nodes/outputNode';
import { TextNode } from './nodes/textNode';
import { MathNode } from './nodes/mathNode';
import { FilterNode } from './nodes/filterNode';
import { TimerNode } from './nodes/timerNode';
import { NoteNode } from './nodes/noteNode';
import { ApiNode } from './nodes/apiNode';
import { ParticleEdge } from './edges/ParticleEdge';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };
const defaultEdgeOptions = {
  type: 'particle',
  style: { stroke: '#94a3b8', strokeWidth: 2, transition: 'stroke 0.3s, stroke-width 0.3s' },
};
const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  customOutput: OutputNode,
  text: TextNode,
  math: MathNode,
  filter: FilterNode,
  timer: TimerNode,
  note: NoteNode,
  api: ApiNode,
};
const edgeTypes = {
  particle: ParticleEdge,
};

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  runLogs: state.runLogs,
  clearLogs: state.clearLogs,
  isSimulating: state.isSimulating,
  loadTemplate: state.loadTemplate,
  theme: state.theme,
  showGrid: state.showGrid,
  showMinimap: state.showMinimap,
  toggleGrid: state.toggleGrid,
  toggleMinimap: state.toggleMinimap,
});

export const PipelineUI = () => {
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const {
      nodes,
      edges,
      getNodeID,
      addNode,
      onNodesChange,
      onEdgesChange,
      onConnect,
      runLogs,
      clearLogs,
      isSimulating,
      loadTemplate,
      theme,
      showGrid,
      showMinimap,
      toggleGrid,
      toggleMinimap,
    } = useStore(selector, shallow);

    const [consoleOpen, setConsoleOpen] = useState(true);
    const consoleBodyRef = useRef(null);
    const { fitView } = useReactFlow();

    // Auto-scroll console logs to bottom
    useEffect(() => {
      if (consoleBodyRef.current) {
        consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
      }
    }, [runLogs, consoleOpen]);

    const getInitNodeData = (nodeID, type) => {
      let nodeData = { id: nodeID, nodeType: `${type}`, status: 'idle' };
      return nodeData;
    }

    const onDrop = useCallback(
        (event) => {
          event.preventDefault();
    
          const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
          if (event?.dataTransfer?.getData('application/reactflow')) {
            const appData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
            const type = appData?.nodeType;
      
            // check if the dropped element is valid
            if (typeof type === 'undefined' || !type) {
              return;
            }
      
            const position = reactFlowInstance.project({
              x: event.clientX - reactFlowBounds.left,
              y: event.clientY - reactFlowBounds.top,
            });
 
            const nodeID = getNodeID(type);
            const newNode = {
              id: nodeID,
              type,
              position,
              data: getInitNodeData(nodeID, type),
            };
      
            addNode(newNode);
          }
        },
        [reactFlowInstance, getNodeID, addNode]
    );

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const handleFitView = () => {
      fitView({ padding: 0.25, duration: 800 });
    };

    // Format connection lines dynamically during visual execution simulation
    const formattedEdges = edges.map(edge => {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const sourceStatus = sourceNode?.data?.status;

      if (sourceStatus === 'success') {
        return {
          ...edge,
          type: 'particle',
          data: { animated: true, particleColor: '#10b981' },
          style: { stroke: '#10b981', strokeWidth: 3, transition: 'stroke 0.3s, stroke-width 0.3s' },
        };
      }
      if (sourceStatus === 'running') {
        return {
          ...edge,
          type: 'particle',
          data: { animated: true, particleColor: '#3b82f6' },
          style: { stroke: '#3b82f6', strokeWidth: 3, transition: 'stroke 0.3s, stroke-width 0.3s' },
        };
      }
      if (sourceStatus === 'error') {
        return {
          ...edge,
          type: 'particle',
          data: { animated: false },
          style: { stroke: '#ef4444', strokeWidth: 2, transition: 'stroke 0.3s' },
        };
      }
      return {
        ...edge,
        type: 'particle',
        data: { animated: false },
      };
    });

    // Theme-dependent colors
    const gridColor = theme === 'dark' ? '#27272a' : '#cbd5e1';
    const maskColor = theme === 'dark' ? 'rgba(9, 13, 22, 0.72)' : 'rgba(248, 250, 252, 0.72)';
    const nodeBgColor = theme === 'dark' ? '#1e293b' : '#eef2ff';

    return (
        <>
        <div className="pipeline-canvas" ref={reactFlowWrapper}>
            <ReactFlow
                nodes={nodes}
                edges={formattedEdges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onInit={setReactFlowInstance}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                proOptions={proOptions}
                defaultEdgeOptions={defaultEdgeOptions}
                defaultMarkerColor={theme === 'dark' ? '#475569' : '#94a3b8'}
                connectionLineStyle={{ stroke: '#6366f1', strokeWidth: 2 }}
                snapGrid={[gridSize, gridSize]}
                connectionLineType='smoothstep'
            >
                {nodes.length === 0 && (
                    <div className="pipeline-empty-state">
                        <div className="pipeline-empty-state__icon">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="16" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                          </svg>
                        </div>
                        <h3>Create your Pipeline</h3>
                        <p>Drag a node from the toolbar to begin, or select a template:</p>
                        <div className="pipeline-empty-state__templates">
                          <button type="button" className="template-btn" onClick={() => loadTemplate('llm')}>
                            💡 LLM Agent
                          </button>
                          <button type="button" className="template-btn" onClick={() => loadTemplate('math')}>
                            🧮 Math Filter
                          </button>
                          <button type="button" className="template-btn" onClick={() => loadTemplate('api')}>
                            🌐 API Fetcher
                          </button>
                        </div>
                    </div>
                )}
                {showGrid && (
                  <Background variant={BackgroundVariant.Lines} color={gridColor} gap={gridSize} />
                )}
                <Controls />
                {showMinimap && (
                  <MiniMap 
                    nodeStrokeColor={(n) => {
                      if (n.data?.status === 'success') return '#10b981';
                      if (n.data?.status === 'running') return '#3b82f6';
                      if (n.data?.status === 'error') return '#ef4444';
                      return '#6366f1';
                    }}
                    nodeColor={nodeBgColor} 
                    maskColor={maskColor} 
                  />
                )}
            </ReactFlow>

            {/* Floating Canvas Settings Panel */}
            <div className="canvas-settings-panel">
              <button 
                type="button" 
                className={`settings-btn ${showGrid ? 'active' : ''}`}
                onClick={toggleGrid}
                title={showGrid ? "Hide Grid Lines" : "Show Grid Lines"}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="9" y1="3" x2="9" y2="21" />
                  <line x1="15" y1="3" x2="15" y2="21" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="3" y1="15" x2="21" y2="15" />
                </svg>
              </button>
              <button 
                type="button" 
                className={`settings-btn ${showMinimap ? 'active' : ''}`}
                onClick={toggleMinimap}
                title={showMinimap ? "Hide Minimap" : "Show Minimap"}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="11" cy="11" r="3" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
              <button 
                type="button" 
                className="settings-btn"
                onClick={handleFitView}
                title="Center & Fit View"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <polyline points="21 15 21 21 15 21" />
                  <polyline points="3 9 3 3 9 3" />
                </svg>
              </button>
            </div>

            {/* Run simulation log console */}
            {runLogs.length > 0 && (
              <div className={`console-panel ${consoleOpen ? 'open' : 'collapsed'}`}>
                <div className="console-panel__header" onClick={() => setConsoleOpen(!consoleOpen)}>
                  <div className="console-panel__title-container">
                    <span className={`console-panel__indicator ${isSimulating ? 'simulating' : ''}`} />
                    <strong>Execution Log Console</strong>
                  </div>
                  <div className="console-panel__actions" onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="console-btn console-btn--clear" onClick={clearLogs}>
                      Clear Logs
                    </button>
                    <button type="button" className="console-btn console-btn--toggle" onClick={() => setConsoleOpen(!consoleOpen)}>
                      {consoleOpen ? 'Collapse' : 'Expand'}
                    </button>
                  </div>
                </div>
                {consoleOpen && (
                  <div className="console-panel__body" ref={consoleBodyRef}>
                    {runLogs.map((log, index) => {
                      let logType = 'info';
                      if (log.startsWith('[START]')) logType = 'start';
                      else if (log.startsWith('[SUCCESS]')) logType = 'success';
                      else if (log.startsWith('[ERROR]') || log.startsWith('[FATAL]')) logType = 'error';
                      else if (log.startsWith('[SKIP]')) logType = 'skip';
                      
                      return (
                        <div key={index} className={`console-log-line console-log-line--${logType}`}>
                          <span className="log-timestamp">[{new Date().toLocaleTimeString()}]</span> {log}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
        </div>
        </>
    )
}
