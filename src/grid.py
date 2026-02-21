from typing import Set, Tuple

# Type alias for clarity
Point = Tuple[int, int]

class Grid:
    """Represents the 2D spatial environment."""
    
    def __init__(self, rows: int, cols: int):
        self._rows = rows
        self._cols = cols
        # Using a set for O(1) obstacle lookup time
        self._obstacles: Set[Point] = set()

    def add_obstacle(self, r: int, c: int) -> None:
        if self.is_valid(r, c):
            self._obstacles.add((r, c))

    def is_valid(self, r: int, c: int) -> bool:
        return 0 <= r < self._rows and 0 <= c < self._cols

    def is_obstacle(self, r: int, c: int) -> bool:
        if not self.is_valid(r, c):
            return True
        return (r, c) in self._obstacles

    @property
    def rows(self) -> int:
        return self._rows

    @property
    def cols(self) -> int:
        return self._cols