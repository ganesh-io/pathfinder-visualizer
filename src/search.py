import time
import heapq
from collections import deque
from dataclasses import dataclass
from typing import List, Dict, Optional
from grid import Point
from graph import Graph
from heuristics import HeuristicFunction

@dataclass
class SearchResult:
    """Encapsulates the results of a search operation."""
    algo_name: str
    path: List[Point]
    nodes_expanded: int
    time_ms: float

def reconstruct_path(parent: Dict[Point, Optional[Point]], start: Point, goal: Point) -> List[Point]:
    """Traces the parent pointers backwards from the goal to the start."""
    path = []
    if goal not in parent:
        return path  # Goal unreachable
        
    curr = goal
    while curr != start:
        path.append(curr)
        curr = parent[curr] # type: ignore
        
    path.append(start)
    path.reverse()
    return path

def run_bfs(graph: Graph, start: Point, goal: Point) -> SearchResult:
    start_time = time.perf_counter()
    
    queue = deque([start])
    visited = {start}
    parent: Dict[Point, Optional[Point]] = {start: None}
    nodes_expanded = 0
    
    while queue:
        curr = queue.popleft()
        nodes_expanded += 1
        
        if curr == goal:
            break
            
        for nxt in graph.get_neighbors(curr):
            if nxt not in visited:
                visited.add(nxt)
                parent[nxt] = curr
                queue.append(nxt)
                
    time_ms = (time.perf_counter() - start_time) * 1000
    return SearchResult("BFS", reconstruct_path(parent, start, goal), nodes_expanded, time_ms)

def run_dfs(graph: Graph, start: Point, goal: Point) -> SearchResult:
    start_time = time.perf_counter()
    
    stack = [start]
    visited = set()
    parent: Dict[Point, Optional[Point]] = {start: None}
    nodes_expanded = 0
    
    while stack:
        curr = stack.pop()
        
        if curr in visited:
            continue
            
        visited.add(curr)
        nodes_expanded += 1
        
        if curr == goal:
            break
            
        # Push in reverse so 'Up' (first in neighbors) is popped first (LIFO)
        for nxt in reversed(graph.get_neighbors(curr)):
            if nxt not in visited:
                parent[nxt] = curr
                stack.append(nxt)
                
    time_ms = (time.perf_counter() - start_time) * 1000
    return SearchResult("DFS", reconstruct_path(parent, start, goal), nodes_expanded, time_ms)

def run_dijkstra(graph: Graph, start: Point, goal: Point) -> SearchResult:
    start_time = time.perf_counter()
    
    # Priority queue stores tuples of (cost, Point)
    pq = [(0.0, start)]
    cost: Dict[Point, float] = {start: 0.0}
    parent: Dict[Point, Optional[Point]] = {start: None}
    nodes_expanded = 0
    
    while pq:
        current_cost, curr = heapq.heappop(pq)
        
        if current_cost > cost.get(curr, float('inf')):
            continue
            
        nodes_expanded += 1
        
        if curr == goal:
            break
            
        for nxt in graph.get_neighbors(curr):
            new_cost = current_cost + 1.0  # Uniform cost
            if new_cost < cost.get(nxt, float('inf')):
                cost[nxt] = new_cost
                parent[nxt] = curr
                heapq.heappush(pq, (new_cost, nxt))
                
    time_ms = (time.perf_counter() - start_time) * 1000
    return SearchResult("Dijkstra", reconstruct_path(parent, start, goal), nodes_expanded, time_ms)

def run_a_star(graph: Graph, start: Point, goal: Point, heuristic: HeuristicFunction, h_name: str) -> SearchResult:
    start_time = time.perf_counter()
    
    # Priority queue stores tuples of (f_score, Point)
    pq = [(heuristic(start, goal), start)]
    g_score: Dict[Point, float] = {start: 0.0}
    parent: Dict[Point, Optional[Point]] = {start: None}
    nodes_expanded = 0
    
    while pq:
        _, curr = heapq.heappop(pq)
        nodes_expanded += 1
        
        if curr == goal:
            break
            
        for nxt in graph.get_neighbors(curr):
            tentative_g = g_score[curr] + 1.0
            if tentative_g < g_score.get(nxt, float('inf')):
                parent[nxt] = curr
                g_score[nxt] = tentative_g
                f_score = tentative_g + heuristic(nxt, goal)
                heapq.heappush(pq, (f_score, nxt))
                
    time_ms = (time.perf_counter() - start_time) * 1000
    return SearchResult(f"A* ({h_name})", reconstruct_path(parent, start, goal), nodes_expanded, time_ms)