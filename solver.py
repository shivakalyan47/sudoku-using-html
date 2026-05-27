import time
import heapq
from typing import List, Tuple, Dict, Any, Optional

class SudokuSolver:
    def __init__(self, board: List[List[int]]):
        """
        Initialize the Sudoku solver with a 9x9 board.
        0 represents an empty cell.
        """
        self.initial_board = [row[:] for row in board]
        self.steps = []  # To record exploration steps for visualization
        self.explored_states = 0
        self.start_time = 0.0
        self.elapsed_time_ms = 0.0

    def get_valid_candidates(self, board: List[List[int]], row: int, col: int) -> List[int]:
        """
        Get list of valid numbers (1-9) that can be placed at board[row][col].
        Uses standard Sudoku constraints for row, column, and 3x3 subgrid.
        """
        used = set()
        
        # Check row
        for c in range(9):
            if board[row][c] != 0:
                used.add(board[row][c])
                
        # Check column
        for r in range(9):
            if board[r][col] != 0:
                used.add(board[r][col])
                
        # Check 3x3 subgrid
        start_row, start_col = 3 * (row // 3), 3 * (col // 3)
        for r in range(start_row, start_row + 3):
            for c in range(start_col, start_col + 3):
                if board[r][c] != 0:
                    used.add(board[r][c])
                    
        return [val for val in range(1, 10) if val not in used]

    def is_valid_input(self, board: List[List[int]]) -> bool:
        """
        Check if the input Sudoku board is valid (no duplicates in rows, columns, or 3x3 grids).
        Empty cells (0) are ignored.
        """
        # Check rows
        for r in range(9):
            row_vals = [val for val in board[r] if val != 0]
            if len(row_vals) != len(set(row_vals)):
                return False

        # Check columns
        for c in range(9):
            col_vals = [board[r][c] for r in range(9) if board[r][c] != 0]
            if len(col_vals) != len(set(col_vals)):
                return False

        # Check 3x3 boxes
        for box_r in range(3):
            for box_c in range(3):
                box_vals = []
                for r in range(box_r * 3, box_r * 3 + 3):
                    for c in range(box_c * 3, box_c * 3 + 3):
                        if board[r][c] != 0:
                            box_vals.append(board[r][c])
                if len(box_vals) != len(set(box_vals)):
                    return False
                    
        return True

    def find_mrv_cell(self, board: List[List[int]]) -> Optional[Tuple[int, int, List[int]]]:
        """
        Find an empty cell using the Minimum Remaining Values (MRV) heuristic.
        Returns (row, col, list_of_valid_candidates) for the cell with the fewest candidates.
        If no empty cells remain, returns None.
        """
        min_candidates = 10
        best_cell = None
        best_candidates = []

        for r in range(9):
            for c in range(9):
                if board[r][c] == 0:
                    candidates = self.get_valid_candidates(board, r, c)
                    num_candidates = len(candidates)
                    
                    # If an empty cell has 0 candidates, it's a dead end
                    if num_candidates == 0:
                        return (r, col := c, [])
                        
                    if num_candidates < min_candidates:
                        min_candidates = num_candidates
                        best_cell = (r, c)
                        best_candidates = candidates

        if best_cell is None:
            return None
        return (best_cell[0], best_cell[1], best_candidates)

    def board_to_tuple(self, board: List[List[int]]) -> Tuple[Tuple[int, ...], ...]:
        """Convert board to hashable and comparable tuple structure."""
        return tuple(tuple(row) for row in board)

    def solve(self) -> Tuple[bool, Optional[List[List[int]]], Dict[str, Any]]:
        """
        Solve the Sudoku puzzle using the A* Search Algorithm.
        
        Cost Function: f(n) = g(n) + h(n)
        g(n) = number of moves/filled cells from the start state
        h(n) = number of empty cells remaining
        
        Returns:
            (success_boolean, solved_board, metrics_dictionary)
        """
        self.steps = []
        self.explored_states = 0
        self.start_time = time.perf_counter()

        # Validate input board first
        if not self.is_valid_input(self.initial_board):
            self.elapsed_time_ms = (time.perf_counter() - self.start_time) * 1000.0
            return False, None, {
                "error": "Invalid board input: violates row, column, or 3x3 subgrid constraints.",
                "states_explored": 0,
                "time_ms": self.elapsed_time_ms,
                "steps": []
            }

        # Count initial empty cells
        initial_empty = sum(row.count(0) for row in self.initial_board)
        
        # If board is already solved
        if initial_empty == 0:
            self.elapsed_time_ms = (time.perf_counter() - self.start_time) * 1000.0
            return True, self.initial_board, {
                "states_explored": 0,
                "time_ms": self.elapsed_time_ms,
                "steps": []
            }

        # State counter to avoid direct board comparison in heapq in case of identical f and h values
        state_id = 0

        # Priority queue stores tuples: (f_score, h_score, state_id, board, g_score)
        pq = []
        initial_board_tuple = self.board_to_tuple(self.initial_board)
        heapq.heappush(pq, (initial_empty, initial_empty, state_id, initial_board_tuple, 0))
        
        # Set to track visited states to avoid duplicate exploration
        visited = set()
        visited.add(initial_board_tuple)

        # Track the last board state displayed to identify cleared cells (backtracks)
        last_board_state = [row[:] for row in self.initial_board]

        while pq:
            f_score, h_score, _, curr_board_tuple, g_score = heapq.heappop(pq)
            self.explored_states += 1

            # Convert current board back to list
            curr_board = [list(row) for row in curr_board_tuple]

            # Detect if there was a backtrack
            # A backtrack is detected if a cell that was filled in our last displayed state is now empty (0)
            backtracked_cells = []
            for r in range(9):
                for c in range(9):
                    if last_board_state[r][c] != 0 and curr_board[r][c] == 0:
                        backtracked_cells.append((r, c))

            # Record this exploration step
            # If we backtracked, we record a backtrack step first
            if backtracked_cells:
                self.steps.append({
                    "board": [row[:] for row in curr_board],
                    "action": "backtrack",
                    "backtracks": backtracked_cells,
                    "row": backtracked_cells[0][0] if backtracked_cells else -1,
                    "col": backtracked_cells[0][1] if backtracked_cells else -1,
                    "val": 0,
                    "g": g_score,
                    "h": h_score,
                    "f": f_score
                })

            # Find cell with Minimum Remaining Values (MRV)
            mrv_info = self.find_mrv_cell(curr_board)

            # If no empty cells, check if solved
            if mrv_info is None:
                if self.is_valid_input(curr_board):
                    self.elapsed_time_ms = (time.perf_counter() - self.start_time) * 1000.0
                    
                    # Record final success state
                    self.steps.append({
                        "board": [row[:] for row in curr_board],
                        "action": "success",
                        "row": -1,
                        "col": -1,
                        "val": -1,
                        "g": 81 - initial_empty + g_score,  # total filled
                        "h": 0,
                        "f": 81
                    })
                    
                    return True, curr_board, {
                        "states_explored": self.explored_states,
                        "time_ms": self.elapsed_time_ms,
                        "steps": self.steps
                    }
                continue

            r, c, candidates = mrv_info

            # Dead end check (cell has 0 valid candidates)
            if not candidates:
                # Log that we reached a dead end on this cell
                self.steps.append({
                    "board": [row[:] for row in curr_board],
                    "action": "deadend",
                    "row": r,
                    "col": c,
                    "val": 0,
                    "g": g_score,
                    "h": h_score,
                    "f": f_score
                })
                continue

            # Update last board state for backtrack detection
            last_board_state = [row[:] for row in curr_board]

            # Generate successor states
            for val in candidates:
                next_board = [row[:] for row in curr_board]
                next_board[r][c] = val
                next_board_tuple = self.board_to_tuple(next_board)

                if next_board_tuple not in visited:
                    visited.add(next_board_tuple)
                    
                    next_g = g_score + 1
                    next_h = h_score - 1
                    next_f = next_g + next_h  # f = g + h (equals initial_empty)

                    # Log the attempt to place val at (r, c)
                    self.steps.append({
                        "board": [row[:] for row in next_board],
                        "action": "examine",
                        "row": r,
                        "col": c,
                        "val": val,
                        "g": next_g,
                        "h": next_h,
                        "f": next_f,
                        "candidates": candidates
                    })

                    state_id += 1
                    heapq.heappush(pq, (next_f, next_h, state_id, next_board_tuple, next_g))

        # If the queue is empty and no solution found
        self.elapsed_time_ms = (time.perf_counter() - self.start_time) * 1000.0
        
        self.steps.append({
            "board": [row[:] for row in self.initial_board],
            "action": "fail",
            "row": -1,
            "col": -1,
            "val": -1,
            "g": 0,
            "h": initial_empty,
            "f": initial_empty
        })
        
        return False, None, {
            "error": "This Sudoku puzzle is unsolvable. Please check the inputs.",
            "states_explored": self.explored_states,
            "time_ms": self.elapsed_time_ms,
            "steps": self.steps
        }
