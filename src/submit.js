import { useState } from 'react';
import toast from 'react-hot-toast';
import { useStore } from './store';

// Helper to sort nodes topologically for execution simulation
const getTopologicalOrder = (nodes, edges) => {
  const inDegree = {};
  const adjacency = {};
  
  nodes.forEach(n => {
    inDegree[n.id] = 0;
    adjacency[n.id] = [];
  });
  
  edges.forEach(e => {
    if (adjacency[e.source] && inDegree[e.target] !== undefined) {
      adjacency[e.source].push(e.target);
      inDegree[e.target] += 1;
    }
  });
  
  let queue = nodes.filter(n => inDegree[n.id] === 0).map(n => n.id);
  const order = [];
  
  while (queue.length > 0) {
    const curr = queue.shift();
    order.push(curr);
    adjacency[curr].forEach(neigh => {
      inDegree[neigh] -= 1;
      if (inDegree[neigh] === 0) {
        queue.push(neigh);
      }
    });
  }
  
  return order;
};

export const SubmitButton = () => {
    const nodes = useStore((state) => state.nodes);
    const edges = useStore((state) => state.edges);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes, edges }),
            });

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            const data = await response.json();
            const dagMessage = data.is_dag
                ? 'DAG: valid pipeline'
                : 'Not a DAG: cycle detected';

            toast(
                <div className="analysis-toast">
                    <strong>Pipeline Analysis</strong>
                    <span>Nodes: {data.num_nodes}</span>
                    <span>Edges: {data.num_edges}</span>
                    <span className={data.is_dag ? 'analysis-toast__dag' : 'analysis-toast__cycle'}>
                        {data.is_dag ? '\u2713' : '\u2715'} {dagMessage}
                    </span>
                </div>,
                { className: data.is_dag ? 'toast-success' : 'toast-error' }
            );
        } catch (error) {
            toast.error("Backend isn't reachable on http://localhost:8000.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button className="submit-button" type="button" onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Analyzing...' : 'Submit'}
        </button>
    );
};

export const RunSimulationButton = () => {
    const nodes = useStore((state) => state.nodes);
    const edges = useStore((state) => state.edges);
    const isSimulating = useStore((state) => state.isSimulating);
    const setSimulating = useStore((state) => state.setSimulating);
    const addLog = useStore((state) => state.addLog);
    const clearLogs = useStore((state) => state.clearLogs);
    const updateNodeStatus = useStore((state) => state.updateNodeStatus);
    const clearNodeStatuses = useStore((state) => state.clearNodeStatuses);
    const updateNodeField = useStore((state) => state.updateNodeField);

    const runSimulation = async () => {
        if (nodes.length === 0) {
            toast.error('Add some nodes to run a simulation.');
            return;
        }

        setSimulating(true);
        clearLogs();
        clearNodeStatuses();
        addLog('[START] Validating pipeline layout with backend...');

        try {
            const response = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes, edges }),
            });

            if (!response.ok) {
                throw new Error('Validation failed');
            }

            const data = await response.json();
            if (!data.is_dag) {
                addLog('[ERROR] Simulation aborted: Cycles detected in the pipeline.');
                toast.error('Cannot run simulation: Cycle detected.');
                setSimulating(false);
                return;
            }

            addLog('[INFO] Pipeline layout validated. Starting execution flow.');
            
            // Get topological execution path
            const executionOrder = getTopologicalOrder(nodes, edges);

            for (const nodeId of executionOrder) {
                const node = nodes.find(n => n.id === nodeId);
                if (!node) continue;

                const nodeType = node.type || node.data?.nodeType || 'unknown';

                // Handle Muted/Skipped node
                if (node.data?.muted) {
                    updateNodeStatus(nodeId, 'skipped');
                    addLog(`[SKIP] Node ${nodeId} (${nodeType}) is muted. Skipping.`);
                    await new Promise(resolve => setTimeout(resolve, 400));
                    continue;
                }

                // Start node execution
                updateNodeStatus(nodeId, 'running');
                addLog(`[RUNNING] Executing Node ${nodeId} (${nodeType})...`);
                
                const startTime = Date.now();
                
                // Simulate processing delay
                const delay = 800 + Math.floor(Math.random() * 600);
                await new Promise(resolve => setTimeout(resolve, delay));
                
                const endTime = Date.now();
                const duration = endTime - startTime;
                updateNodeField(nodeId, 'executionTime', duration);

                // Basic validation errors to make it feel realistic
                let hasError = false;
                let errorMsg = '';

                if (nodeType === 'api' && !node.data?.url) {
                    hasError = true;
                    errorMsg = 'Missing API URL parameter.';
                } else if (nodeType === 'filter' && !node.data?.condition) {
                    hasError = true;
                    errorMsg = 'Missing Filter condition.';
                }

                if (hasError) {
                    updateNodeStatus(nodeId, 'error');
                    addLog(`[ERROR] Node ${nodeId} failed: ${errorMsg}`);
                    addLog('[FATAL] Pipeline execution halted due to errors.');
                    setSimulating(false);
                    return;
                }

                // Node success
                updateNodeStatus(nodeId, 'success');
                addLog(`[SUCCESS] Node ${nodeId} completed successfully in ${duration}ms.`);
                await new Promise(resolve => setTimeout(resolve, 400));
            }

            addLog('[COMPLETED] All active nodes completed. Pipeline run finished.');
        } catch (error) {
            addLog('[ERROR] Connection to backend validation failed.');
            toast.error("Validation failed. Check if backend is running.");
        } finally {
            setSimulating(false);
        }
    };

    return (
        <button 
            className="run-simulation-button" 
            type="button" 
            onClick={runSimulation} 
            disabled={isSimulating}
        >
            {isSimulating ? (
                <>
                    <span className="spinner" />
                    Simulating...
                </>
            ) : (
                <>
                    <svg className="run-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    Run Simulation
                </>
            )}
        </button>
    );
};
