// store.js

import { create } from "zustand";
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    MarkerType,
  } from 'reactflow';

export const useStore = create((set, get) => ({
    nodes: [],
    edges: [],
    nodeIDs: {},
    past: [],
    future: [],
    
    // Canvas Settings state
    showGrid: true,
    showMinimap: true,
    toggleGrid: () => set({ showGrid: !get().showGrid }),
    toggleMinimap: () => set({ showMinimap: !get().showMinimap }),

    // Theme state
    theme: 'light',
    toggleTheme: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),

    // Simulation state
    runLogs: [],
    isSimulating: false,

    getNodeID: (type) => {
        const newIDs = {...get().nodeIDs};
        if (newIDs[type] === undefined) {
            newIDs[type] = 0;
        }
        newIDs[type] += 1;
        set({nodeIDs: newIDs});
        return `${type}-${newIDs[type]}`;
    },

    saveHistory: () => {
        const current = {
            nodes: get().nodes.map(n => ({
                ...n,
                position: { ...n.position },
                data: { ...n.data }
            })),
            edges: get().edges.map(e => ({ ...e }))
        };
        set({
            past: [...get().past.slice(-49), current],
            future: []
        });
    },

    undo: () => {
        const past = get().past;
        if (past.length === 0) return;

        const previous = past[past.length - 1];
        const newPast = past.slice(0, past.length - 1);

        const current = {
            nodes: get().nodes.map(n => ({
                ...n,
                position: { ...n.position },
                data: { ...n.data }
            })),
            edges: get().edges.map(e => ({ ...e }))
        };

        set({
            nodes: previous.nodes,
            edges: previous.edges,
            past: newPast,
            future: [current, ...get().future.slice(0, 49)]
        });
    },

    redo: () => {
        const future = get().future;
        if (future.length === 0) return;

        const next = future[0];
        const newFuture = future.slice(1);

        const current = {
            nodes: get().nodes.map(n => ({
                ...n,
                position: { ...n.position },
                data: { ...n.data }
            })),
            edges: get().edges.map(e => ({ ...e }))
        };

        set({
            nodes: next.nodes,
            edges: next.edges,
            past: [...get().past.slice(-49), current],
            future: newFuture
        });
    },

    addNode: (node) => {
        get().saveHistory();
        set({
            nodes: [...get().nodes, { ...node, data: { ...node.data, status: 'idle' } }]
        });
    },

    deleteNode: (nodeId) => {
        get().saveHistory();
        set({
            nodes: get().nodes.filter(n => n.id !== nodeId),
            edges: get().edges.filter(e => e.source !== nodeId && e.target !== nodeId)
        });
    },

    duplicateNode: (nodeId) => {
        const nodeToDup = get().nodes.find(n => n.id === nodeId);
        if (!nodeToDup) return;

        const newId = get().getNodeID(nodeToDup.type);
        const newNode = {
            ...nodeToDup,
            id: newId,
            position: {
                x: nodeToDup.position.x + 40,
                y: nodeToDup.position.y + 40
            },
            data: {
                ...nodeToDup.data,
                id: newId,
                status: 'idle'
            }
        };

        get().saveHistory();
        set({
            nodes: [...get().nodes, newNode]
        });
    },

    toggleMuteNode: (nodeId) => {
        get().saveHistory();
        set({
            nodes: get().nodes.map(n => {
                if (n.id === nodeId) {
                    return {
                        ...n,
                        data: {
                            ...n.data,
                            muted: !n.data.muted
                        }
                    };
                }
                return n;
            })
        });
    },

    onNodesChange: (changes) => {
        // Save history only on deletion/addition events in changes array to avoid flooding on drag
        const hasStructuralChange = changes.some(c => c.type === 'remove' || c.type === 'add');
        if (hasStructuralChange) {
            get().saveHistory();
        }
        set({
            nodes: applyNodeChanges(changes, get().nodes),
        });
    },

    onEdgesChange: (changes) => {
        const hasStructuralChange = changes.some(c => c.type === 'remove');
        if (hasStructuralChange) {
            get().saveHistory();
        }
        set({
            edges: applyEdgeChanges(changes, get().edges),
        });
    },

    onConnect: (connection) => {
        get().saveHistory();
        set({
            edges: addEdge({
                ...connection, 
                type: 'smoothstep', 
                animated: true, 
                style: { stroke: '#6366f1', strokeWidth: 2 },
                markerEnd: {type: MarkerType.Arrow, height: '20px', width: '20px'}
            }, get().edges),
        });
    },

    updateNodeField: (nodeId, fieldName, fieldValue) => {
        set({
            nodes: get().nodes.map((node) => {
                if (node.id === nodeId) {
                    return {
                        ...node,
                        data: { ...node.data, [fieldName]: fieldValue },
                    };
                }
                return node;
            }),
        });
    },

    // Topological auto layout (no dependencies needed)
    autoLayout: () => {
        const nodes = get().nodes;
        const edges = get().edges;
        if (nodes.length === 0) return;

        const inDegree = {};
        const adjacency = {};
        nodes.forEach(node => {
            inDegree[node.id] = 0;
            adjacency[node.id] = [];
        });

        edges.forEach(edge => {
            if (adjacency[edge.source] && inDegree[edge.target] !== undefined) {
                adjacency[edge.source].push(edge.target);
                inDegree[edge.target] += 1;
            }
        });

        const queue = nodes.filter(node => inDegree[node.id] === 0).map(node => node.id);
        const levels = {};
        queue.forEach(id => {
            levels[id] = 0;
        });

        while (queue.length > 0) {
            const curr = queue.shift();
            const currLevel = levels[curr] || 0;
            adjacency[curr].forEach(neighbor => {
                levels[neighbor] = Math.max(levels[neighbor] || 0, currLevel + 1);
                inDegree[neighbor] -= 1;
                if (inDegree[neighbor] === 0) {
                    queue.push(neighbor);
                }
            });
        }

        // Handle cycle elements
        nodes.forEach(node => {
            if (levels[node.id] === undefined) {
                levels[node.id] = 0;
            }
        });

        const levelGroups = {};
        nodes.forEach(node => {
            const lvl = levels[node.id];
            if (!levelGroups[lvl]) {
                levelGroups[lvl] = [];
            }
            levelGroups[lvl].push(node);
        });

        get().saveHistory();
        
        const updatedNodes = nodes.map(node => {
            const lvl = levels[node.id];
            const idx = levelGroups[lvl].indexOf(node);
            
            const groupHeight = levelGroups[lvl].length * 160;
            const startY = 80 + Math.max(0, (500 - groupHeight) / 2);
            
            return {
                ...node,
                position: {
                    x: 100 + lvl * 280,
                    y: startY + idx * 160
                }
            };
        });

        set({ nodes: updatedNodes });
    },

    loadTemplate: (templateName) => {
        get().saveHistory();
        
        let templateNodes = [];
        let templateEdges = [];
        
        if (templateName === 'llm') {
            templateNodes = [
                { id: 'customInput-1', type: 'customInput', position: { x: 80, y: 200 }, data: { id: 'customInput-1', nodeType: 'customInput', inputName: 'user_prompt', inputType: 'Text', status: 'idle' } },
                { id: 'llm-1', type: 'llm', position: { x: 360, y: 170 }, data: { id: 'llm-1', nodeType: 'llm', status: 'idle' } },
                { id: 'customOutput-1', type: 'customOutput', position: { x: 640, y: 200 }, data: { id: 'customOutput-1', nodeType: 'customOutput', outputName: 'chat_response', outputType: 'Text', status: 'idle' } }
            ];
            templateEdges = [
                { id: 'e-1', source: 'customInput-1', target: 'llm-1', targetHandle: 'llm-1-prompt', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
                { id: 'e-2', source: 'llm-1', target: 'customOutput-1', sourceHandle: 'llm-1-response', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } }
            ];
        } else if (templateName === 'math') {
            templateNodes = [
                { id: 'customInput-1', type: 'customInput', position: { x: 80, y: 100 }, data: { id: 'customInput-1', nodeType: 'customInput', inputName: 'number_a', inputType: 'Text', status: 'idle' } },
                { id: 'customInput-2', type: 'customInput', position: { x: 80, y: 280 }, data: { id: 'customInput-2', nodeType: 'customInput', inputName: 'number_b', inputType: 'Text', status: 'idle' } },
                { id: 'math-1', type: 'math', position: { x: 360, y: 160 }, data: { id: 'math-1', nodeType: 'math', operation: '+', status: 'idle' } },
                { id: 'filter-1', type: 'filter', position: { x: 640, y: 180 }, data: { id: 'filter-1', nodeType: 'filter', condition: '> 10', status: 'idle' } },
                { id: 'customOutput-1', type: 'customOutput', position: { x: 920, y: 190 }, data: { id: 'customOutput-1', nodeType: 'customOutput', outputName: 'final_result', outputType: 'Text', status: 'idle' } }
            ];
            templateEdges = [
                { id: 'e-1', source: 'customInput-1', target: 'math-1', targetHandle: 'math-1-a', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
                { id: 'e-2', source: 'customInput-2', target: 'math-1', targetHandle: 'math-1-b', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
                { id: 'e-3', source: 'math-1', target: 'filter-1', targetHandle: 'filter-1-input', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
                { id: 'e-4', source: 'filter-1', target: 'customOutput-1', targetHandle: 'customOutput-1-value', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } }
            ];
        } else if (templateName === 'api') {
            templateNodes = [
                { id: 'customInput-1', type: 'customInput', position: { x: 80, y: 200 }, data: { id: 'customInput-1', nodeType: 'customInput', inputName: 'user_id', inputType: 'Text', status: 'idle' } },
                { id: 'api-1', type: 'api', position: { x: 360, y: 180 }, data: { id: 'api-1', nodeType: 'api', method: 'GET', url: 'https://api.github.com/users', status: 'idle' } },
                { id: 'customOutput-1', type: 'customOutput', position: { x: 640, y: 200 }, data: { id: 'customOutput-1', nodeType: 'customOutput', outputName: 'api_response', outputType: 'Text', status: 'idle' } }
            ];
            templateEdges = [
                { id: 'e-1', source: 'customInput-1', target: 'api-1', targetHandle: 'api-1-input', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } },
                { id: 'e-2', source: 'api-1', target: 'customOutput-1', targetHandle: 'customOutput-1-value', animated: true, type: 'smoothstep', markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } }
            ];
        }

        const newIDs = {};
        templateNodes.forEach(node => {
            const parts = node.id.split('-');
            const type = parts[0];
            const num = parseInt(parts[1], 10);
            if (!isNaN(num)) {
                newIDs[type] = Math.max(newIDs[type] || 0, num);
            }
        });

        set({
            nodes: templateNodes,
            edges: templateEdges,
            nodeIDs: newIDs
        });
    },

    importPipeline: (payload) => {
        const { nodes = [], edges = [] } = payload;
        get().saveHistory();

        const newIDs = {};
        nodes.forEach(node => {
            const parts = node.id.split('-');
            const type = parts[0];
            const num = parseInt(parts[1], 10);
            if (!isNaN(num)) {
                newIDs[type] = Math.max(newIDs[type] || 0, num);
            }
        });

        set({
            nodes: nodes.map(n => ({ ...n, data: { ...n.data, status: 'idle' } })),
            edges: edges,
            nodeIDs: newIDs
        });
    },

    setSimulating: (isSimulating) => set({ isSimulating }),
    addLog: (log) => set({ runLogs: [...get().runLogs, log] }),
    clearLogs: () => set({ runLogs: [] }),
    
    updateNodeStatus: (nodeId, status) => {
        set({
            nodes: get().nodes.map(n => {
                if (n.id === nodeId) {
                    return {
                        ...n,
                        data: {
                            ...n.data,
                            status
                        }
                    };
                }
                return n;
            })
        });
    },

    clearNodeStatuses: () => {
        set({
            nodes: get().nodes.map(n => ({
                ...n,
                data: {
                    ...n.data,
                    status: 'idle',
                    executionTime: undefined
                }
            }))
        });
    }
}));
