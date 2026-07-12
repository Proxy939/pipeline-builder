import { useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { ReactFlowProvider } from 'reactflow';
import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton, RunSimulationButton } from './submit';
import { useStore } from './store';

function AppContent() {
  const undo = useStore((state) => state.undo);
  const redo = useStore((state) => state.redo);
  const autoLayout = useStore((state) => state.autoLayout);
  const loadTemplate = useStore((state) => state.loadTemplate);
  const past = useStore((state) => state.past);
  const future = useStore((state) => state.future);

  // Theme & Import/Export states
  const theme = useStore((state) => state.theme);
  const toggleTheme = useStore((state) => state.toggleTheme);
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const importPipeline = useStore((state) => state.importPipeline);

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleTemplateChange = (e) => {
    if (e.target.value) {
      loadTemplate(e.target.value);
      e.target.value = ''; // Reset select to let user pick again
    }
  };

  const handleExport = () => {
    if (nodes.length === 0) {
      toast.error("Add some nodes to export a pipeline.");
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ nodes, edges }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "pipeline-flow.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Pipeline exported as JSON!");
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const payload = JSON.parse(event.target.result);
        if (!Array.isArray(payload.nodes) || !Array.isArray(payload.edges)) {
          throw new Error("Invalid configuration file. Must contain nodes and edges arrays.");
        }
        importPipeline(payload);
        toast.success("Pipeline imported successfully!");
      } catch (err) {
        toast.error("Import failed: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input element
  };

  return (
    <div className={`app-shell ${theme === 'dark' ? 'dark' : ''}`}>
      <header className="app-bar">
        <div className="app-bar__branding">
          <svg className="app-bar__logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
          <div className="app-bar__title">Pipeline Builder</div>
        </div>

        <div className="app-bar__controls">
          {/* Theme Toggle Button */}
          <button 
            type="button" 
            className="control-btn control-btn--theme"
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <div className="divider" />

          {/* Undo/Redo Group */}
          <div className="control-group">
            <button 
              type="button" 
              className="control-btn" 
              onClick={undo} 
              disabled={past.length === 0}
              title="Undo (Ctrl+Z)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7v6h6" />
                <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
              </svg>
            </button>
            <button 
              type="button" 
              className="control-btn" 
              onClick={redo} 
              disabled={future.length === 0}
              title="Redo (Ctrl+Y)"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 7v6h-6" />
                <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
              </svg>
            </button>
          </div>

          <div className="divider" />

          {/* Import/Export Group */}
          <div className="control-group">
            <button 
              type="button" 
              className="control-btn" 
              onClick={handleExport}
              title="Export Pipeline to JSON"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Export</span>
            </button>
            <button 
              type="button" 
              className="control-btn" 
              onClick={() => document.getElementById('import-file-input').click()}
              title="Import Pipeline from JSON"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>Import</span>
            </button>
            <input 
              type="file" 
              id="import-file-input" 
              accept=".json" 
              onChange={handleImport} 
              style={{ display: 'none' }} 
            />
          </div>

          <div className="divider" />

          {/* Canvas Actions */}
          <button 
            type="button" 
            className="control-btn control-btn--layout" 
            onClick={autoLayout}
            title="Auto-Arrange Layout"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="9" rx="1" />
              <rect x="14" y="3" width="7" height="5" rx="1" />
              <rect x="14" y="12" width="7" height="9" rx="1" />
              <rect x="3" y="16" width="7" height="5" rx="1" />
            </svg>
            <span>Auto Layout</span>
          </button>

          <div className="template-select-wrapper">
            <select className="template-select" onChange={handleTemplateChange} defaultValue="">
              <option value="" disabled>Load Template...</option>
              <option value="llm">LLM Agent flow</option>
              <option value="math">Math & Filter flow</option>
              <option value="api">API Fetcher flow</option>
            </select>
          </div>

          <div className="divider" />

          {/* Action Buttons */}
          <div className="action-group">
            <RunSimulationButton />
            <SubmitButton />
          </div>
        </div>
      </header>
      <PipelineToolbar />
      <PipelineUI />
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <ReactFlowProvider>
      <AppContent />
    </ReactFlowProvider>
  );
}

export default App;
