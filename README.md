# Pipeline Builder

![Pipeline Builder](screenshot.png)

Pipeline Builder is a full-stack, interactive visual editor that allows you to design, connect, and simulate complex data processing workflows. Using an intuitive node-based canvas, users can drag pre-configured blocks, link their input/output handles, and run step-by-step logic executions with real-time visual tracing.

---

## Key Features

### 1. Interactive Node-Based Canvas
* **Drag-and-Drop Editor**: Add, duplicate, mute, or delete nodes on a responsive grid.
* **Topological Auto-Layout**: Instantly arrange and align nodes horizontally based on data flow direction with a single click.
* **Collapsible Node Bodies**: Collapse individual node cards to keep the canvas clean and focused.

### 2. Multi-Node Palette (9 Specialized Blocks)
* **Input**: Define variables and set data types (Text, Number, JSON, etc.).
* **Output**: Label and capture final branch values.
* **LLM**: Configure prompting structures with system and user instructions.
* **Text**: Freeform text area supporting dynamic variable insertion.
* **Math**: Apply arithmetic operations (+, -, ×, ÷) to two inputs.
* **Filter**: Set conditional statements to route or discard data.
* **Timer**: Introduce custom millisecond delays into the execution path.
* **API**: Make parameterized HTTP requests (GET, POST, PUT, DELETE) and capture responses.
* **Note**: Add rich comment cards to document sections of your pipeline.

### 3. Step-by-Step Execution Simulator
* **Topological Simulation**: Walks through active nodes sequentially.
* **Animated Data Packets**: Glowing particles flow along the connection paths in real-time as data is transmitted.
* **Execution Time Badges**: Displays precise millisecond run-times (`⚡ 1146ms`) on node headers upon completion.
* **Live Execution Console**: A collapsible developer console logging timestamps, start events, skips, successes, and errors.
* **Mute Option**: Temporarily disable nodes to test alternative branches.

### 4. Advanced Tooling
* **Undo & Redo**: Complete history tracking with keyboard shortcuts (`Ctrl + Z` / `Ctrl + Y`).
* **Export / Import**: Save canvas layouts locally as JSON files and reload them instantly.
* **Canvas Settings**: Toggle grid lines, show/hide the minimap, and auto-zoom to fit the viewport.
* **Seamless Dark Mode**: Toggle between light and pure black themes.

---

## How It Works: Backend Graph Validation

The backend uses **Kahn's Algorithm** to validate the structural integrity of your pipeline before running a simulation:
1. When a run or analysis is triggered, the current nodes and edges are posted to the API.
2. The server constructs an adjacency list and calculates in-degrees (incoming connections) for each node.
3. It iteratively resolves nodes with zero incoming connections.
4. If all nodes are successfully resolved, the graph is verified as a **Directed Acyclic Graph (DAG)** and the simulation begins.
5. If nodes remain unresolved, the server detects a cyclic loop (e.g., Node A pointing to B, pointing to A) and halts execution to prevent infinite loops.

---

## Getting Started

### Prerequisites
* Python 3.10+
* Node.js (v16 or higher)

### 1. Run the Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Activate the Python virtual environment:
   ```bash
   # Windows
   .\venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```
3. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```
The backend API will run on `http://localhost:8000`.

### 2. Run the Frontend
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install package dependencies:
   ```bash
   npm install
   ```
3. Start the React app:
   ```bash
   npm start
   ```
The application will open automatically in your browser at `http://localhost:3000`.
