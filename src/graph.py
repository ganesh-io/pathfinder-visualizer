from typing import List
from grid import Grid, Point

class Graph:
    """Abstraction layer mapping the Grid to a Graph structure for algorithms."""
    
    def __init__(self, grid: Grid):
        self._grid = grid

    def get_neighbors(self, p: Point) -> List[Point]:
        """Returns valid, non-obstacle adjacent points (N, E, S, W)."""
        neighbors = []
        r, c = p
        
        # Deterministic order: Up, Right, Down, Left
        directions = [(-1, 0), (0, 1), (1, 0), (0, -1)]
        
        for dr, dc in directions:
            nr, nc = r + dr, c + dc
            if self._grid.is_valid(nr, nc) and not self._grid.is_obstacle(nr, nc):
                neighbors.append((nr, nc))
                
        return neighbors