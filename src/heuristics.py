import math
from typing import Callable
from grid import Point

# Type signature for heuristic functions
HeuristicFunction = Callable[[Point, Point], float]

def manhattan(a: Point, b: Point) -> float:
    """Optimal heuristic for 4-way grid movement."""
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

def euclidean(a: Point, b: Point) -> float:
    """Straight-line distance."""
    return math.hypot(a[0] - b[0], a[1] - b[1])