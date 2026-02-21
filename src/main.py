import os
import sys
from pathlib import Path

# Ensure the src folder is in the path to allow direct execution
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from grid import Grid
from graph import Graph
import heuristics as h
from search import run_bfs, run_dfs, run_dijkstra, run_a_star, SearchResult

def print_metrics(res: SearchResult, file_out=sys.stdout):
    path_len = len(res.path) - 1 if res.path else -1
    line = f"{res.algo_name:<20} {path_len:<15} {res.nodes_expanded:<15} {res.time_ms:.4f} ms\n"
    file_out.write(line)

def print_path(res: SearchResult, file_out):
    file_out.write(f"Algorithm: {res.algo_name}\n")
    if not res.path:
        file_out.write("Path: No path found.\n\n")
        return
        
    file_out.write(f"Path Length: {len(res.path) - 1} steps\n")
    file_out.write("Path Coordinates: ")
    
    path_str = " -> ".join([f"({r},{c})" for r, c in res.path])
    file_out.write(path_str + "\n\n")

def main():
    # 1. Initialize environment
    ROWS, COLS = 10, 10
    grid = Grid(ROWS, COLS)

    # Add deterministic obstacles (a wall with a gap)
    for r in range(8):
        grid.add_obstacle(r, 4)
    for c in range(5, 8):
        grid.add_obstacle(7, c)

    graph = Graph(grid)
    start = (0, 0)
    goal = (9, 9)

    # 2. Setup output directories
    project_root = Path(__file__).parent.parent
    results_dir = project_root / "results"
    results_dir.mkdir(exist_ok=True)

    paths_file_path = results_dir / "paths.txt"
    metrics_file_path = results_dir / "metrics.txt"

    # 3. Execute Algorithms
    results = [
        run_bfs(graph, start, goal),
        run_dfs(graph, start, goal),
        run_dijkstra(graph, start, goal),
        run_a_star(graph, start, goal, h.manhattan, "Manhattan"),
        run_a_star(graph, start, goal, h.euclidean, "Euclidean")
    ]

    # 4. Output Results
    header = f"{'Algorithm':<20} {'Path Length':<15} {'Nodes Expanded':<15} Time (ms)\n"
    separator = "-" * 60 + "\n"

    print(header + separator.strip())

    with open(paths_file_path, 'w') as path_file, open(metrics_file_path, 'w') as metrics_file:
        metrics_file.write(header + separator)
        
        for res in results:
            # Console output
            print_metrics(res)
            # File outputs
            print_metrics(res, metrics_file)
            print_path(res, path_file)

    print(f"\nAnalysis complete. Detailed paths saved to '{results_dir.relative_to(Path.cwd())}/paths.txt'.")

if __name__ == "__main__":
    main()