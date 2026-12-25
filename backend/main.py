"""
main.py - Backend for the pipeline builder

What this file does:
1. Receives the pipeline (nodes + edges) from the frontend
2. Counts how many nodes and edges are in the pipeline
3. Checks if the pipeline is a DAG (Directed Acyclic Graph)
   - DAG means the graph has no cycles, i.e. you can't start at a
     node, follow the arrows, and end up back at the same node.
   - We use Kahn's algorithm for this: keep removing nodes that have
     no incoming edges. If we manage to remove every node, there was
     no cycle. If some nodes are left over, they must be stuck in a cycle.
4. Returns {num_nodes, num_edges, is_dag} back to the frontend
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# The frontend runs on localhost:3000 and the backend on localhost:8000.
# Browsers block requests between different ports unless CORS is enabled,
# so we allow the frontend origin here.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Request models ----------
# These define the shape of the JSON the frontend sends us.
# ReactFlow nodes/edges have many fields, but we only care about a few.

class Node(BaseModel):
    id: str


class Edge(BaseModel):
    source: str  # id of the node the edge starts from
    target: str  # id of the node the edge points to


class Pipeline(BaseModel):
    nodes: list[Node]
    edges: list[Edge]


# ---------- Helper ----------

def check_is_dag(nodes, edges):
    """Returns True if the given graph has no cycles (Kahn's algorithm)."""

    # in_degree = how many edges point INTO each node
    # adjacency = for each node, which nodes it points to
    in_degree = {node.id: 0 for node in nodes}
    adjacency = {node.id: [] for node in nodes}

    for edge in edges:
        # Ignore edges that reference unknown nodes, just to be safe
        if edge.source in adjacency and edge.target in in_degree:
            adjacency[edge.source].append(edge.target)
            in_degree[edge.target] += 1

    # Start with all nodes that have no incoming edges
    queue = [node_id for node_id, degree in in_degree.items() if degree == 0]
    visited_count = 0

    while queue:
        current = queue.pop()
        visited_count += 1

        # "Remove" this node: reduce in-degree of its neighbours
        for neighbour in adjacency[current]:
            in_degree[neighbour] -= 1
            # If a neighbour has no more incoming edges, it's ready to process
            if in_degree[neighbour] == 0:
                queue.append(neighbour)

    # If we visited every unique node, there was no cycle
    return visited_count == len(in_degree)


# ---------- Routes ----------

@app.get("/")
def read_root():
    return {"Ping": "Pong"}


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: Pipeline):
    num_nodes = len(pipeline.nodes)
    num_edges = len(pipeline.edges)
    is_dag = check_is_dag(pipeline.nodes, pipeline.edges)

    return {
        "num_nodes": num_nodes,
        "num_edges": num_edges,
        "is_dag": is_dag,
    }