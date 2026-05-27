# Intelligent Sudoku Solver Agent Using A* Algorithm

An academic-grade, modern AI showcase demonstrating an intelligent Sudoku Solver agent powered by the **A* Search Algorithm** and **Constraint Satisfaction Programming (CSP)** heuristics. The project features a robust **FastAPI (Python)** backend engine and a stunning, responsive **Glassmorphism (HTML5/CSS3/JS)** dashboard with full playback control visualization.

---

## 🌟 Key Features

- **A* Search Engine**: Custom-built Python solver executing informed state-space search.
- **Minimum Remaining Values (MRV)**: Heuristic search pruning to prioritize highly constrained cells first, enormously shrinking the branch factor.
- **Double-Direction Playback Visualizer**: Complete visual representation of the agent's exploration path (cell selections, value assignments, dead ends, and backtracks).
- **Interactive Control Deck**:
  - Play / Pause / Resume auto-play.
  - Step-by-Step navigation (Forward `>` and Backward `<`) to inspect A* steps manually.
  - Granular Speed Slider (10ms to 1000ms delay per step).
  - Preloaded Puzzles deck (Easy, Medium, Hard, and mathematically Impossible).
- **Real-Time Input Validation**: Interactive duplicate detection in rows, columns, and 3x3 grids immediately flags conflicts on the grid.
- **Obsidian Space Glassmorphic Design**: Futuristic translucent elements, vibrant neon color coding, custom CSS keyframe animations, and 100% responsiveness.
- **Analytical Metrics Board**: Live stats displaying execution speed in milliseconds, popped search nodes (explored states), search cost $f(n) = g(n) + h(n)$ calculations, and step tracking.

---

## 🧠 The A* Algorithm & Heuristic Search Formulation

Sudoku is mathematically structured as a **Constraint Satisfaction Problem (CSP)** with 81 variables (cells), domains of digits 1-9, and row/column/box constraints. To solve it using informed search, the agent models states as partially completed grids.

### Total Cost Evaluation
The agent prioritizes states in its priority queue (`heapq`) using the standard A* equation:

$$f(n) = g(n) + h(n)$$

Where:
- **$g(n)$ (Path Cost):** The depth of the search path. Formulated as the number of filled cells since the starting configuration.
- **$h(n)$ (Heuristic Cost):** The estimated remaining distance to the goal. Formulated as the count of remaining empty cells on the grid.

### Search Optimization (Pruning & MRV)
1. **Constant $f(n)$ Property**: Since $g(n)$ (cells filled) increases by 1 at each move and $h(n)$ (cells empty) decreases by 1, the total $f(n) = g(n) + h(n)$ remains constant ($81 - \text{initial presets}$) for all valid assignments along a branch.
2. **Priority Ordering**: To reach the solution (where $h(n) = 0$), the priority queue (`heapq`) is ordered by popping states with **lower $h(n)$** values (nodes deeper in the tree).
3. **Minimum Remaining Values (MRV)**: To prevent massive exponential branching, the agent evaluates all empty cells and chooses the cell with the absolute fewest legal options first. If a cell has **0 valid values**, the search space is immediately pruned (backtracked).

---

## 🛠️ Project Structure

```
├── static/
│   ├── index.html     # Beautiful frontend structural layout
│   ├── style.css      # Premium glassmorphic styling & keyframe animations
│   └── script.js      # Playback engine, board validation & API interface
├── solver.py          # A* Search Sudoku Solver class using heapq & MRV
├── puzzles.py         # Static dataset of preloaded Sudoku puzzles
├── app.py             # FastAPI backend server configuration
├── run.py             # Entry-point python runner script
└── README.md          # Technical documentation
```

---

## 🚀 Getting Started & Setup Instructions

Ensure you have **Python 3.10+** installed. The project utilizes `FastAPI`, `Uvicorn`, and `pydantic`.

### 1. Installation
In your terminal, navigate to the project directory and install the required lightweight dependencies:
```bash
pip install fastapi uvicorn pydantic
```

### 2. Running the Application
Launch the server using the provided `run.py` runner script:
```bash
python run.py
```

### 3. Open in Browser
Once the server starts successfully, open your browser and navigate to:
```
http://127.0.0.1:8000
```

---

## 📊 Visual Code Legend

The visualizer indicates the agent's actions with distinct, neon-glow colors:
- **Preset Numbers (Cyan Font, Translucent Cyan Background)**: The immutable starting conditions of the puzzle.
- **Manual Entries (White Font, Translucent Background)**: Numbers typed in manually by the user.
- **Active Selection (Magenta Glow / Scaled Box)**: The exact coordinate the A* agent is examining in the current step.
- **Trying Values (Yellow Border / Yellow Font)**: The candidate number currently being assigned to test row/col/box validity.
- **Correct Path (Emerald Green Glow)**: The final correct numbers comprising the solved grid.
- **Backtrack / Conflict (Red/Pink Flash)**: Triggered when the agent reaches a dead-end state and reverts to a previous priority node.

---

## 👨‍💻 Academic & Engineering Credits
- **Coursework Presentation:** Built as an advanced AI demonstration for student project review.
- **Backend Architecture:** Python 3 + FastAPI async endpoints + `heapq`.
- **Frontend Architecture:** CSS Grid, backdrop-filters, custom sliders, dynamic DOM manipulation, and asynchronous REST fetch.
