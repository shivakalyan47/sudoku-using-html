# Intelligent Sudoku Solver Agent Using A* Algorithm

An academic-grade, modern AI showcase demonstrating an intelligent Sudoku Solver agent powered by the **A* Search Algorithm** and **Constraint Satisfaction Programming (CSP)** heuristics. The project features a dual-agent execution architecture: a robust **FastAPI (Python)** backend engine and a serverless **Browser-Side Client Agent (JavaScript)** that is 100% operational on static hosts like **GitHub Pages**!

The interface is styled in a futuristic **Obsidian Space Glassmorphism** dashboard (HTML5/CSS3) with full playback visualizer controls (Play/Pause, manual Step Forward/Backward, and granular speed slider).

---

## 🌟 Key Features

- **Dual-Agent Architecture**: 
  - **Server Agent (Python)**: Executes A* informed state-space search via async REST API.
  - **Browser Agent (JavaScript Edge)**: Performs a 1:1 replica of the A* algorithm locally in the browser when the FastAPI server is offline. Perfect for **GitHub Pages serverless deployment**!
- **A* Search Engine**: Custom-built solver executing informed search using the priority function: $f(n) = g(n) + h(n)$.
- **Minimum Remaining Values (MRV)**: Heuristic search pruning to prioritize highly constrained cells first, enormously shrinking the branching factor and pruning dead ends.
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
The agent prioritizes states in its priority queue (`heapq` in Python, sorted array in JS) using the standard A* equation:

$$f(n) = g(n) + h(n)$$

Where:
- **$g(n)$ (Path Cost):** The depth of the search path. Formulated as the number of filled cells since the starting configuration.
- **$h(n)$ (Heuristic Cost):** The estimated remaining distance to the goal. Formulated as the count of remaining empty cells on the grid.

### Search Optimization (Pruning & MRV)
1. **Constant $f(n)$ Property**: Since $g(n)$ (cells filled) increases by 1 at each move and $h(n)$ (cells empty) decreases by 1, the total $f(n) = g(n) + h(n)$ remains constant ($81 - \text{initial presets}$) for all valid assignments along a branch.
2. **Priority Ordering**: To reach the solution (where $h(n) = 0$), the priority queue is ordered by popping states with **lower $h(n)$** values (nodes deeper in the tree).
3. **Minimum Remaining Values (MRV)**: To prevent massive exponential branching, the agent evaluates all empty cells and chooses the cell with the absolute fewest legal options first. If a cell has **0 valid values**, the search space is immediately pruned (backtracked).

---

## 🛠️ Project Structure

```
├── static/
│   ├── index.html     # Beautiful frontend structural layout
│   ├── style.css      # Premium glassmorphic styling & keyframe animations
│   └── script.js      # Playback engine, Browser Solver & API interface
├── solver.py          # A* Search Sudoku Solver class using heapq & MRV
├── puzzles.py         # Static dataset of preloaded Sudoku puzzles
├── app.py             # FastAPI backend server configuration
├── run.py             # Entry-point python runner script
└── README.md          # Technical documentation
```

---

## 🚀 Local Installation & Run

Ensure you have **Python 3.10+** installed. The project utilizes `FastAPI`, `Uvicorn`, and `pydantic`.

### 1. Installation
In your terminal, navigate to the project directory and install dependencies:
```bash
pip install fastapi uvicorn pydantic
```

### 2. Running the Application
Launch the server using the runner script:
```bash
python run.py
```

### 3. Open in Browser
Once the server starts successfully, open your browser and navigate to:
```
http://127.0.0.1:8000
```

---

## 📦 Static Deployment on GitHub Pages

Because the frontend is equipped with a serverless JS A* engine fallback and local datasets, you can deploy the visual website directly onto **GitHub Pages** for free static hosting!

### Setup Steps:
1. Go to [github.com/new](https://github.com/new) and create a public repository named **`sudoku-using-html`** (leave the boxes for README, .gitignore, and license unchecked).
2. Open a terminal in `c:\Users\shiva\Downloads\AAT\suduko_HTML` and link your local Git repository:
   ```bash
   # Rename branch to main
   git branch -M main

   # Link local repo to your GitHub remote
   git remote add origin https://github.com/USERNAME/sudoku-using-html.git

   # Push to main
   git push -u origin main
   ```
3. On GitHub, navigate to your repository **Settings** -> **Pages**.
4. Under **Build and deployment**:
   - Set **Source** to **Deploy from a branch**.
   - Set **Branch** to **`main`** and **`/ (root)`**.
   - Click **Save**.
5. Within 1-2 minutes, your website will be live at:
   `https://USERNAME.github.io/sudoku-using-html/`
6. When accessed on GitHub Pages, the interface will operate entirely client-side, showing `[Browser Client Edge (GitHub Pages)]` in the status header, and executing A* search directly in your browser with identical performance statistics!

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
- **Edge Architecture:** JavaScript ES6 async client edge solver.
