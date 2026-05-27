import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

from solver import SudokuSolver
from puzzles import get_random_puzzle

app = FastAPI(
    title="Intelligent Sudoku Solver Agent API",
    description="Backend API for solving Sudoku using the A* Search algorithm.",
    version="1.0.0"
)

# Enable Cross-Origin Resource Sharing (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SudokuBoard(BaseModel):
    board: List[List[int]] = Field(
        ..., 
        description="A 9x9 Sudoku board, where 0 represents an empty cell.",
        min_items=9,
        max_items=9
    )

@app.post("/api/solve")
async def solve_sudoku(data: SudokuBoard):
    """
    Solve a given 9x9 Sudoku board using the A* Search algorithm.
    """
    # Initialize the A* solver with the user's grid
    solver = SudokuSolver(data.board)
    success, solution, metrics = solver.solve()
    
    return {
        "success": success,
        "solution": solution,
        "metrics": metrics
    }

@app.get("/api/generate")
async def generate_puzzle(difficulty: str = "easy"):
    """
    Retrieve a preloaded puzzle of the specified difficulty (easy, medium, hard, impossible).
    """
    puzzle = get_random_puzzle(difficulty)
    return {
        "board": puzzle,
        "difficulty": difficulty
    }

from fastapi.responses import FileResponse

@app.get("/")
async def serve_index():
    """Serve the main index.html file."""
    return FileResponse("index.html")

@app.get("/style.css")
async def serve_css():
    """Serve the stylesheet style.css."""
    return FileResponse("style.css")

@app.get("/script.js")
async def serve_js():
    """Serve the script.js file."""
    return FileResponse("script.js")

if __name__ == "__main__":
    # Standard entry point to run uvicorn server locally on port 8000
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
