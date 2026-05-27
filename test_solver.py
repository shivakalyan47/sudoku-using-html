from solver import SudokuSolver

def main():
    # Standard Wikipedia Sudoku puzzle (Easy/Medium)
    board = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ]

    print("Initial Sudoku Board:")
    for row in board:
        print(row)
    print("\nInitializing A* Solver...")
    
    solver = SudokuSolver(board)
    success, solved_board, metrics = solver.solve()
    
    if success:
        print("\nSudoku Solved Successfully!")
        print("Solved Board:")
        for row in solved_board:
            print(row)
        print("\nPerformance Metrics:")
        print(f"- States Explored: {metrics['states_explored']}")
        print(f"- Solving Time: {metrics['time_ms']:.2f} ms")
        print(f"- Visualization Steps Recorded: {len(metrics['steps'])}")
        
        # Verify first few steps
        print("\nSample Steps for Frontend Visualizer:")
        for i, step in enumerate(metrics['steps'][:5]):
            print(f"Step {i+1}: Action={step['action']}, Cell=({step['row']}, {step['col']}), Val={step['val']}, g={step['g']}, h={step['h']}")
    else:
        print(f"\nFailed to Solve: {metrics.get('error', 'Unknown Error')}")

if __name__ == "__main__":
    main()
